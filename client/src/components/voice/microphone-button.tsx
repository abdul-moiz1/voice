import { Mic, Square } from "lucide-react";
import { cn } from "@/lib/utils";
import type { VoiceState } from "@shared/schema";

interface MicrophoneButtonProps {
  state: VoiceState;
  isRecording: boolean;
  onToggle: () => void;
  disabled?: boolean;
  className?: string;
}

export function MicrophoneButton({
  state,
  isRecording,
  onToggle,
  disabled = false,
  className,
}: MicrophoneButtonProps) {
  const isActive = state === "listening";
  const isBusy = state === "thinking" || state === "speaking";
  const isDisabled = disabled || isBusy;

  return (
    <div className={cn("relative flex items-center justify-center", className)}>
      {isActive && (
        <>
          <div
            className="absolute inset-0 rounded-full bg-primary/20 animate-pulse-ring-outer"
            aria-hidden="true"
          />
          <div
            className="absolute inset-2 rounded-full bg-primary/30 animate-pulse-ring"
            aria-hidden="true"
          />
        </>
      )}
      
      <button
        type="button"
        onClick={onToggle}
        disabled={isDisabled}
        className={cn(
          "relative z-10 flex items-center justify-center rounded-full transition-all duration-200",
          "w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
          isActive
            ? "bg-destructive text-destructive-foreground shadow-lg scale-105"
            : "bg-primary text-primary-foreground shadow-md",
          isDisabled && "opacity-50 cursor-not-allowed",
          !isDisabled && !isActive && "hover:scale-105 hover:shadow-lg active:scale-100"
        )}
        aria-label={isRecording ? "Stop recording" : "Start recording"}
        aria-pressed={isRecording}
        data-testid="button-microphone"
      >
        {isRecording ? (
          <Square className="h-8 w-8 md:h-10 md:w-10" fill="currentColor" />
        ) : (
          <Mic className="h-8 w-8 md:h-10 md:w-10" />
        )}
      </button>
    </div>
  );
}
