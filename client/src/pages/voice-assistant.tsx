import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ThemeToggle } from "@/components/theme-toggle";
import { StatusIndicator } from "@/components/voice/status-indicator";
import { MicrophoneButton } from "@/components/voice/microphone-button";
import { AudioVisualizer } from "@/components/voice/audio-visualizer";
import { MessageTranscript } from "@/components/voice/message-transcript";
import { ConnectionStatus } from "@/components/voice/connection-status";
import { TextInput } from "@/components/voice/text-input";
import { useVoiceAssistant } from "@/hooks/use-voice-assistant";
import { Sparkles, RotateCcw, AlertCircle } from "lucide-react";

export default function VoiceAssistant() {
  const {
    state,
    isConnected,
    isRecording,
    messages,
    audioLevel,
    error,
    startRecording,
    stopRecording,
    sendTextMessage,
    clearMessages,
  } = useVoiceAssistant();

  const handleMicToggle = () => {
    if (isRecording) {
      stopRecording();
    } else {
      startRecording();
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center justify-between gap-4 px-4 md:px-6">
          <div className="flex items-center gap-2">
            <div className="flex items-center justify-center w-8 h-8 rounded-md bg-primary">
              <Sparkles className="h-4 w-4 text-primary-foreground" />
            </div>
            <span className="font-semibold text-lg tracking-tight">Voice AI</span>
          </div>
          <div className="flex items-center gap-2">
            <ConnectionStatus isConnected={isConnected} />
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-8 md:px-6 md:py-12">
        <Card className="w-full max-w-2xl shadow-lg">
          <CardContent className="p-6 md:p-8 lg:p-10">
            <div className="flex flex-col items-center gap-8">
              <div className="text-center">
                <h1 className="text-2xl md:text-3xl font-semibold tracking-tight mb-2">
                  AI Assistant
                </h1>
                <p className="text-muted-foreground text-sm md:text-base">
                  Type your message or use the microphone to interact
                </p>
              </div>

              <StatusIndicator state={state} />

              <AudioVisualizer state={state} audioLevel={audioLevel} />

              <MicrophoneButton
                state={state}
                isRecording={isRecording}
                onToggle={handleMicToggle}
                disabled={!isConnected}
              />

              {error && (
                <div className="flex items-center gap-2 text-destructive text-sm animate-slide-up-fade">
                  <AlertCircle className="h-4 w-4" />
                  <span data-testid="error-message">{error}</span>
                </div>
              )}

              <p className="text-xs text-muted-foreground text-center max-w-sm">
                {state === "ready" && "Type a message below to start a conversation with AI"}
                {state === "listening" && "Recording audio..."}
                {state === "thinking" && "Processing your request..."}
                {state === "speaking" && "AI is responding..."}
                {state === "error" && "An error occurred. Please try again."}
              </p>

              <div className="w-full max-w-md pt-2">
                <TextInput
                  onSend={sendTextMessage}
                  state={state}
                  isConnected={isConnected}
                />
              </div>
            </div>

            {messages.length > 0 && (
              <>
                <Separator className="my-8" />
                
                <div className="flex items-center justify-between mb-4 gap-4">
                  <h2 className="text-lg font-medium">Conversation</h2>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearMessages}
                    className="text-muted-foreground"
                    data-testid="button-clear-messages"
                  >
                    <RotateCcw className="h-4 w-4 mr-2" />
                    Clear
                  </Button>
                </div>

                <div className="h-64 md:h-80 lg:h-96 border rounded-lg bg-muted/20">
                  <MessageTranscript messages={messages} />
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </main>

      <footer className="border-t py-4">
        <div className="container flex items-center justify-center px-4 md:px-6">
          <p className="text-xs text-muted-foreground">
            Powered by Google Vertex AI Gemini
          </p>
        </div>
      </footer>
    </div>
  );
}
