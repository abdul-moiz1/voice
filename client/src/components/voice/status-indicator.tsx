import { cn } from "@/lib/utils";
import type { VoiceState } from "@shared/schema";

interface StatusIndicatorProps {
  state: VoiceState;
  className?: string;
}

const statusConfig: Record<VoiceState, { label: string; showDot: boolean }> = {
  ready: { label: "Ready", showDot: false },
  listening: { label: "Listening", showDot: true },
  thinking: { label: "Processing", showDot: true },
  speaking: { label: "Speaking", showDot: true },
  error: { label: "Error", showDot: false },
};

export function StatusIndicator({ state, className }: StatusIndicatorProps) {
  const config = statusConfig[state];

  return (
    <div
      className={cn(
        "flex items-center justify-center gap-2 text-sm font-medium uppercase tracking-wide transition-opacity duration-300",
        state === "error" ? "text-destructive" : "text-muted-foreground",
        className
      )}
      role="status"
      aria-live="polite"
      data-testid="status-indicator"
    >
      {config.showDot && (
        <span
          className={cn(
            "inline-block h-2 w-2 rounded-full animate-status-dot",
            state === "listening" && "bg-status-online",
            state === "thinking" && "bg-status-away",
            state === "speaking" && "bg-primary"
          )}
          aria-hidden="true"
        />
      )}
      <span data-testid="status-text">{config.label}</span>
    </div>
  );
}
