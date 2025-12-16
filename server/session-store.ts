import type { Session, Message } from "@shared/schema";
import { randomUUID } from "crypto";

class SessionStore {
  private sessions: Map<string, Session>;
  private cleanupInterval: NodeJS.Timeout | null = null;
  private readonly SESSION_TIMEOUT = 30 * 60 * 1000; // 30 minutes

  constructor() {
    this.sessions = new Map();
    this.startCleanup();
  }

  createSession(): Session {
    const session: Session = {
      id: randomUUID(),
      messages: [],
      createdAt: new Date(),
      lastActivity: new Date(),
    };
    this.sessions.set(session.id, session);
    return session;
  }

  getSession(sessionId: string): Session | undefined {
    const session = this.sessions.get(sessionId);
    if (session) {
      session.lastActivity = new Date();
    }
    return session;
  }

  addMessage(sessionId: string, message: Omit<Message, "id" | "timestamp">): Message | undefined {
    const session = this.sessions.get(sessionId);
    if (!session) return undefined;

    const fullMessage: Message = {
      ...message,
      id: randomUUID(),
      timestamp: new Date(),
    };

    session.messages.push(fullMessage);
    session.lastActivity = new Date();
    return fullMessage;
  }

  getConversationHistory(sessionId: string): Message[] {
    const session = this.sessions.get(sessionId);
    return session?.messages || [];
  }

  deleteSession(sessionId: string): boolean {
    return this.sessions.delete(sessionId);
  }

  private startCleanup(): void {
    this.cleanupInterval = setInterval(() => {
      const now = Date.now();
      const entries = Array.from(this.sessions.entries());
      for (const [id, session] of entries) {
        if (now - session.lastActivity.getTime() > this.SESSION_TIMEOUT) {
          this.sessions.delete(id);
          console.log(`Session ${id} expired and removed`);
        }
      }
    }, 5 * 60 * 1000); // Check every 5 minutes
  }

  destroy(): void {
    if (this.cleanupInterval) {
      clearInterval(this.cleanupInterval);
    }
    this.sessions.clear();
  }
}

export const sessionStore = new SessionStore();
