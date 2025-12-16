import { WebSocket, WebSocketServer } from "ws";
import type { Server } from "http";
import { sessionStore } from "./session-store";
import { vertexClient } from "./vertex-client";
import { speechService } from "./speech-service";
import type { VoiceState, WebSocketMessage, StatusMessage, TranscriptMessage, ErrorMessage } from "@shared/schema";

interface AudioMessage {
  type: "audio";
  payload: {
    audio: string;
  };
}

interface ClientSession {
  ws: WebSocket;
  sessionId: string;
  audioBuffer: Buffer[];
  isProcessing: boolean;
  audioMimeType?: string;
  audioSampleRate?: number;
}

const clients = new Map<WebSocket, ClientSession>();

function sendMessage(ws: WebSocket, message: WebSocketMessage): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(message));
  }
}

function sendStatus(ws: WebSocket, state: VoiceState, message?: string): void {
  const statusMessage: StatusMessage = {
    type: "status",
    payload: { state, message },
  };
  sendMessage(ws, statusMessage);
}

function sendTranscript(ws: WebSocket, role: "user" | "assistant", text: string): void {
  const transcriptMessage: TranscriptMessage = {
    type: "transcript",
    payload: { role, text },
  };
  sendMessage(ws, transcriptMessage);
}

function sendError(ws: WebSocket, error: string, code?: string): void {
  const errorMessage: ErrorMessage = {
    type: "error",
    payload: { error, code },
  };
  sendMessage(ws, errorMessage);
}

function sendAudio(ws: WebSocket, audioData: Buffer): void {
  const audioMessage: AudioMessage = {
    type: "audio",
    payload: {
      audio: audioData.toString("base64"),
    },
  };
  sendMessage(ws, audioMessage);
}

async function processTextMessage(client: ClientSession, text: string): Promise<void> {
  if (client.isProcessing) return;
  client.isProcessing = true;

  const { ws, sessionId } = client;

  try {
    sendStatus(ws, "thinking");
    
    sendTranscript(ws, "user", text);
    sessionStore.addMessage(sessionId, { role: "user", content: text });

    const history = sessionStore.getConversationHistory(sessionId);
    const historyWithoutCurrent = history.slice(0, -1);
    
    const response = await vertexClient.generateResponse(text, historyWithoutCurrent);

    sessionStore.addMessage(sessionId, { role: "assistant", content: response.text });
    
    sendStatus(ws, "speaking");
    sendTranscript(ws, "assistant", response.text);

    const audioBuffer = await speechService.synthesizeSpeech(response.text);
    if (audioBuffer) {
      sendAudio(ws, audioBuffer);
    }
    
    sendStatus(ws, "ready");
  } catch (error) {
    console.error("Error processing text message:", error);
    sendError(ws, "Failed to process your request. Please try again.");
    sendStatus(ws, "error");
    await new Promise((resolve) => setTimeout(resolve, 2000));
    sendStatus(ws, "ready");
  } finally {
    client.isProcessing = false;
  }
}

async function processAudioBuffer(client: ClientSession): Promise<void> {
  if (client.isProcessing || client.audioBuffer.length === 0) return;
  client.isProcessing = true;

  const { ws, sessionId } = client;

  try {
    sendStatus(ws, "thinking");

    const combinedAudio = Buffer.concat(client.audioBuffer);
    const transcription = await speechService.transcribeAudio(
      combinedAudio, 
      client.audioMimeType, 
      client.audioSampleRate
    );
    
    sendTranscript(ws, "user", transcription);
    sessionStore.addMessage(sessionId, { role: "user", content: transcription });

    const history = sessionStore.getConversationHistory(sessionId);
    const historyWithoutCurrent = history.slice(0, -1);
    
    const response = await vertexClient.generateResponse(transcription, historyWithoutCurrent);

    sessionStore.addMessage(sessionId, { role: "assistant", content: response.text });
    
    sendStatus(ws, "speaking");
    sendTranscript(ws, "assistant", response.text);

    const audioBuffer = await speechService.synthesizeSpeech(response.text);
    if (audioBuffer) {
      sendAudio(ws, audioBuffer);
    }
    
    sendStatus(ws, "ready");
  } catch (error) {
    console.error("Error processing audio:", error);
    sendError(ws, "Failed to process audio. Please try again.");
    sendStatus(ws, "error");
    await new Promise((resolve) => setTimeout(resolve, 2000));
    sendStatus(ws, "ready");
  } finally {
    client.isProcessing = false;
    client.audioBuffer = [];
    client.audioMimeType = undefined;
    client.audioSampleRate = undefined;
  }
}

function handleMessage(ws: WebSocket, client: ClientSession, data: string): void {
  try {
    const message = JSON.parse(data);

    switch (message.type) {
      case "text":
        if (message.payload?.text) {
          processTextMessage(client, message.payload.text);
        }
        break;

      case "audio":
        if (message.payload?.audio) {
          try {
            const audioData = Buffer.from(message.payload.audio, "base64");
            client.audioBuffer.push(audioData);
            if (typeof message.payload.mimeType === "string") {
              client.audioMimeType = message.payload.mimeType;
            }
            if (typeof message.payload.sampleRate === "number" && !isNaN(message.payload.sampleRate)) {
              client.audioSampleRate = Math.round(message.payload.sampleRate);
            }
          } catch (err) {
            console.error("Failed to decode audio data:", err);
          }
        }
        break;

      case "start":
        client.audioBuffer = [];
        sendStatus(ws, "listening");
        break;

      case "stop":
        if (client.audioBuffer.length > 0) {
          processAudioBuffer(client);
        } else {
          sendStatus(ws, "ready");
        }
        break;

      default:
        console.warn("Unknown message type:", message.type);
    }
  } catch (error) {
    console.error("Failed to parse WebSocket message:", error);
    sendError(ws, "Invalid message format");
  }
}

export function setupWebSocket(server: Server): WebSocketServer {
  const wss = new WebSocketServer({ server, path: "/ws" });

  console.log("WebSocket server initialized on /ws");

  wss.on("connection", (ws: WebSocket) => {
    const session = sessionStore.createSession();
    
    const client: ClientSession = {
      ws,
      sessionId: session.id,
      audioBuffer: [],
      isProcessing: false,
    };

    clients.set(ws, client);
    console.log(`New WebSocket connection: session ${session.id}`);

    sendStatus(ws, "ready", "Connected to Voice AI Assistant");

    ws.on("message", (data: Buffer) => {
      handleMessage(ws, client, data.toString());
    });

    ws.on("close", () => {
      console.log(`WebSocket closed: session ${client.sessionId}`);
      clients.delete(ws);
    });

    ws.on("error", (error) => {
      console.error(`WebSocket error for session ${client.sessionId}:`, error);
      clients.delete(ws);
    });
  });

  return wss;
}
