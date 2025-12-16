# Voice AI Assistant

## Overview

A real-time voice AI assistant web application that enables natural voice conversations with an intelligent AI powered by Google Vertex AI Gemini. Users can speak through their browser microphone, receive AI-generated voice responses, and maintain conversation state per session. The application features a clean, professional UI following Fluent Design principles with enterprise SaaS aesthetics.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture
- **Framework**: React with TypeScript, built using Vite
- **Routing**: Wouter for lightweight client-side routing
- **State Management**: TanStack React Query for server state, React hooks for local state
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with CSS variables for theming (light/dark mode support)
- **Design System**: Fluent Design principles with Microsoft Teams/Linear-inspired aesthetics
- **Voice Handling**: Custom `useVoiceAssistant` hook managing WebSocket connections, audio recording via Web Audio API, and playback

### Backend Architecture
- **Runtime**: Node.js with ESM modules
- **Framework**: Express.js for HTTP endpoints
- **Real-time Communication**: WebSocket (ws) for bidirectional voice/text streaming
- **Session Management**: In-memory session store with auto-cleanup (30-minute timeout)
- **AI Integration**: Google Vertex AI SDK for Gemini model access

### Data Storage
- **Database**: PostgreSQL with Drizzle ORM for schema management
- **Schema Location**: `shared/schema.ts` defines both database tables and TypeScript types
- **Session Data**: In-memory Map for voice conversation sessions (not persisted)
- **User Data**: PostgreSQL table for user authentication (username/password)

### API Structure
- **REST Endpoints**:
  - `GET /api/health` - Health check with Vertex AI status
  - `GET /api/status` - Service version and configuration info
- **WebSocket Endpoint**: `/ws` for voice session handling
- **WebSocket Message Types**: text, audio, status, error, transcript

### Build System
- **Client**: Vite builds to `dist/public`
- **Server**: esbuild bundles server code to `dist/index.cjs`
- **Development**: Hot module replacement via Vite dev server

## External Dependencies

### AI Services
- **Google Vertex AI**: Enterprise Gemini API for conversation generation
  - Authentication: Service Account via `GOOGLE_APPLICATION_CREDENTIALS`
  - Required env vars: `PROJECT_ID`, `LOCATION` (default: us-central1), `MODEL` (default: gemini-1.5-pro)
  - Endpoint: `https://us-central1-aiplatform.googleapis.com`

### Database
- **PostgreSQL**: Primary data store
  - Connection via `DATABASE_URL` environment variable
  - Managed with Drizzle Kit for migrations (`npm run db:push`)

### Key NPM Packages
- `@google-cloud/vertexai` - Vertex AI SDK
- `ws` - WebSocket server
- `drizzle-orm` / `drizzle-zod` - Database ORM and schema validation
- `express` / `express-session` - HTTP server and session middleware
- `@tanstack/react-query` - Client data fetching
- `@radix-ui/*` - Accessible UI primitives
- `tailwindcss` - Utility-first CSS

### Replit-Specific
- `@replit/vite-plugin-runtime-error-modal` - Development error overlay
- `@replit/vite-plugin-cartographer` - Development tooling (dev only)