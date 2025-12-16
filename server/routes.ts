import type { Express } from "express";
import { type Server } from "http";
import { storage } from "./storage";
import { setupWebSocket } from "./websocket-handler";
import { vertexClient } from "./vertex-client";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  setupWebSocket(httpServer);

  app.get("/api/health", (_req, res) => {
    res.json({
      status: "ok",
      timestamp: new Date().toISOString(),
      vertexAI: vertexClient.getStatus(),
    });
  });

  app.get("/api/status", (_req, res) => {
    const vertexStatus = vertexClient.getStatus();
    res.json({
      service: "Voice AI Assistant",
      version: "1.0.0",
      vertexAI: {
        configured: vertexStatus.configured,
        location: vertexStatus.location,
        model: vertexStatus.model,
      },
    });
  });

  return httpServer;
}
