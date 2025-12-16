import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

// Voice AI Types (in-memory, not persisted)
export type VoiceState = "ready" | "listening" | "thinking" | "speaking" | "error";

export interface Message {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: Date;
  audioData?: string; // base64 encoded audio
}

export interface Session {
  id: string;
  messages: Message[];
  createdAt: Date;
  lastActivity: Date;
}

export interface WebSocketMessage {
  type: "text" | "audio" | "status" | "error" | "transcript";
  payload: unknown;
}

export interface TextMessage extends WebSocketMessage {
  type: "text";
  payload: {
    text: string;
  };
}

export interface AudioMessage extends WebSocketMessage {
  type: "audio";
  payload: {
    audio: string; // base64 encoded audio
    mimeType?: string; // audio MIME type (e.g., "audio/webm;codecs=opus")
    sampleRate?: number; // audio sample rate in Hz
  };
}

export interface StatusMessage extends WebSocketMessage {
  type: "status";
  payload: {
    state: VoiceState;
    message?: string;
  };
}

export interface TranscriptMessage extends WebSocketMessage {
  type: "transcript";
  payload: {
    role: "user" | "assistant";
    text: string;
  };
}

export interface ErrorMessage extends WebSocketMessage {
  type: "error";
  payload: {
    error: string;
    code?: string;
  };
}
