import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import type { VoiceState } from "@shared/schema";

interface AudioVisualizerProps {
  state: VoiceState;
  audioLevel?: number;
  className?: string;
}

const BAR_COUNT = 5;

export function AudioVisualizer({ state, audioLevel = 0, className }: AudioVisualizerProps) {
  const isActive = state === "listening" || state === "speaking";
  const barsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!barsRef.current || !isActive) return;

    const bars = barsRef.current.querySelectorAll<HTMLDivElement>("[data-bar]");
    bars.forEach((bar, index) => {
      const baseHeight = 20;
      const maxHeight = 100;
      const delay = index * 0.1;
      const variation = Math.sin(Date.now() / 300 + index) * 0.3 + 0.7;
      const height = baseHeight + (maxHeight - baseHeight) * audioLevel * variation;
      bar.style.height = `${Math.min(height, maxHeight)}%`;
      bar.style.animationDelay = `${delay}s`;
    });
  }, [audioLevel, isActive]);

  if (!isActive) {
    return (
      <div className={cn("flex items-center justify-center gap-1 h-12", className)}>
        {Array.from({ length: BAR_COUNT }).map((_, i) => (
          <div
            key={i}
            className="w-1 h-3 rounded-full bg-muted transition-all duration-300"
          />
        ))}
      </div>
    );
  }

  return (
    <div
      ref={barsRef}
      className={cn("flex items-end justify-center gap-1 h-12", className)}
      role="img"
      aria-label={state === "listening" ? "Audio input visualizer" : "Audio output visualizer"}
    >
      {Array.from({ length: BAR_COUNT }).map((_, i) => (
        <div
          key={i}
          data-bar
          className={cn(
            "w-1 rounded-full transition-all duration-100",
            state === "listening" && "bg-status-online",
            state === "speaking" && "bg-primary",
            "animate-waveform"
          )}
          style={{
            height: "20%",
            animationDelay: `${i * 0.15}s`,
          }}
        />
      ))}
    </div>
  );
}
