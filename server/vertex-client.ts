import { VertexAI } from "@google-cloud/vertexai";
import type { Message } from "@shared/schema";

interface VertexClientConfig {
  projectId: string;
  location: string;
  model: string;
}

interface ChatResponse {
  text: string;
  audioData?: string;
}

class VertexClient {
  private vertexAI: VertexAI | null = null;
  private config: VertexClientConfig;
  private initialized: boolean = false;

  constructor() {
    this.config = {
      projectId: process.env.PROJECT_ID || "",
      location: process.env.LOCATION || "us-central1",
      model: process.env.MODEL || "gemini-1.5-pro",
    };
  }

  private initialize(): void {
    if (this.initialized) return;

    if (!this.config.projectId) {
      console.warn("PROJECT_ID environment variable not set. Vertex AI features will be limited.");
      return;
    }

    try {
      this.vertexAI = new VertexAI({
        project: this.config.projectId,
        location: this.config.location,
      });
      this.initialized = true;
      console.log(`Vertex AI initialized with project: ${this.config.projectId}, location: ${this.config.location}`);
    } catch (error) {
      console.error("Failed to initialize Vertex AI:", error);
    }
  }

  async generateResponse(
    userMessage: string,
    conversationHistory: Message[]
  ): Promise<ChatResponse> {
    this.initialize();

    if (!this.vertexAI) {
      return this.getFallbackResponse(userMessage);
    }

    try {
      const generativeModel = this.vertexAI.getGenerativeModel({
        model: this.config.model,
      });

      const contents = this.buildContents(conversationHistory, userMessage);

      const result = await generativeModel.generateContent({
        contents,
        generationConfig: {
          temperature: 0.7,
          maxOutputTokens: 1024,
          topP: 0.95,
          topK: 40,
        },
        systemInstruction: {
          role: "system",
          parts: [
            {
              text: `You are a helpful, friendly voice AI assistant. Keep your responses concise and conversational, as they will be spoken aloud. Avoid using special characters, markdown, or long lists. Respond naturally as if having a real conversation.`,
            },
          ],
        },
      });

      const response = result.response;
      const textContent = response.candidates?.[0]?.content?.parts?.[0]?.text || "";

      return {
        text: textContent.trim(),
      };
    } catch (error) {
      console.error("Vertex AI generation error:", error);
      return this.getFallbackResponse(userMessage);
    }
  }

  private buildContents(history: Message[], currentMessage: string) {
    const contents: Array<{ role: string; parts: Array<{ text: string }> }> = [];

    for (const msg of history) {
      contents.push({
        role: msg.role === "user" ? "user" : "model",
        parts: [{ text: msg.content }],
      });
    }

    contents.push({
      role: "user",
      parts: [{ text: currentMessage }],
    });

    return contents;
  }

  private getFallbackResponse(userMessage: string): ChatResponse {
    const responses = [
      "I'm here to help! However, I'm currently running in demo mode without full AI capabilities. Please configure the Vertex AI credentials to enable full functionality.",
      "I understand you said something, but I'm operating in limited mode. To enable full AI responses, please set up your Google Cloud credentials.",
      "Thanks for speaking with me! I'm currently in demo mode. Set up PROJECT_ID and Google Cloud credentials to unlock my full potential.",
    ];

    return {
      text: responses[Math.floor(Math.random() * responses.length)],
    };
  }

  isConfigured(): boolean {
    return Boolean(this.config.projectId);
  }

  getStatus(): { configured: boolean; projectId: string; location: string; model: string } {
    return {
      configured: this.isConfigured(),
      projectId: this.config.projectId || "not set",
      location: this.config.location,
      model: this.config.model,
    };
  }
}

export const vertexClient = new VertexClient();
