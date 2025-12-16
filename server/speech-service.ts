import { SpeechClient, protos } from "@google-cloud/speech";
import { TextToSpeechClient, protos as ttsProtos } from "@google-cloud/text-to-speech";

class SpeechService {
  private speechClient: SpeechClient | null = null;
  private ttsClient: TextToSpeechClient | null = null;
  private initialized: boolean = false;

  private initialize(): void {
    if (this.initialized) return;

    try {
      if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        this.speechClient = new SpeechClient();
        this.ttsClient = new TextToSpeechClient();
        this.initialized = true;
        console.log("Speech services initialized successfully");
      } else {
        console.warn("GOOGLE_APPLICATION_CREDENTIALS not set. Speech services will be limited.");
      }
    } catch (error) {
      console.error("Failed to initialize speech services:", error);
    }
  }

  async transcribeAudio(audioBuffer: Buffer, mimeType?: string, sampleRate?: number): Promise<string> {
    this.initialize();

    if (!this.speechClient) {
      return "[Voice transcription unavailable - please configure Google Cloud credentials]";
    }

    try {
      const audio = {
        content: audioBuffer.toString("base64"),
      };

      let encoding: string;
      if (mimeType?.includes("ogg")) {
        encoding = "OGG_OPUS";
      } else if (mimeType?.includes("webm")) {
        encoding = "WEBM_OPUS";
      } else {
        encoding = "OGG_OPUS";
      }

      const config: protos.google.cloud.speech.v1.IRecognitionConfig = {
        encoding: encoding as any,
        sampleRateHertz: sampleRate || 48000,
        languageCode: "en-US",
        enableAutomaticPunctuation: true,
        model: "latest_short",
      };

      const request: protos.google.cloud.speech.v1.IRecognizeRequest = {
        audio,
        config,
      };

      const [response] = await this.speechClient.recognize(request);
      
      const transcription = response.results
        ?.map((result) => result.alternatives?.[0]?.transcript)
        .filter(Boolean)
        .join(" ");

      return transcription || "[No speech detected]";
    } catch (error: any) {
      console.error("Speech transcription error:", error?.message || error);
      if (error.code === 3 || error.code === "INVALID_ARGUMENT") {
        return "[Could not recognize speech - please try speaking more clearly]";
      }
      if (error.code === 7 || error.code === "PERMISSION_DENIED") {
        return "[Speech API not enabled - please enable the Cloud Speech-to-Text API in your Google Cloud project]";
      }
      return "[Voice transcription error - please try again]";
    }
  }

  async synthesizeSpeech(text: string): Promise<Buffer | null> {
    this.initialize();

    if (!this.ttsClient) {
      console.warn("TTS client not available");
      return null;
    }

    try {
      const request: ttsProtos.google.cloud.texttospeech.v1.ISynthesizeSpeechRequest = {
        input: { text },
        voice: {
          languageCode: "en-US",
          name: "en-US-Neural2-F",
          ssmlGender: "FEMALE" as any,
        },
        audioConfig: {
          audioEncoding: "MP3" as any,
          speakingRate: 1.0,
          pitch: 0,
        },
      };

      const [response] = await this.ttsClient.synthesizeSpeech(request);
      
      if (response.audioContent) {
        return Buffer.from(response.audioContent as Uint8Array);
      }
      return null;
    } catch (error) {
      console.error("Text-to-speech error:", error);
      return null;
    }
  }

  isConfigured(): boolean {
    this.initialize();
    return this.initialized;
  }
}

export const speechService = new SpeechService();
