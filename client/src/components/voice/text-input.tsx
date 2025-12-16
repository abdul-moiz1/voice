import { useState, useRef, useEffect, KeyboardEvent } from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Send } from "lucide-react";
import type { VoiceState } from "@shared/schema";

interface TextInputProps {
  onSend: (text: string) => void;
  state: VoiceState;
  isConnected: boolean;
  className?: string;
}

export function TextInput({ onSend, state, isConnected, className }: TextInputProps) {
  const [value, setValue] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  const isDisabled = !isConnected || state === "thinking" || state === "speaking";

  const handleSubmit = () => {
    const trimmed = value.trim();
    if (trimmed && !isDisabled) {
      onSend(trimmed);
      setValue("");
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  useEffect(() => {
    if (state === "ready" && inputRef.current) {
      inputRef.current.focus();
    }
  }, [state]);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="Type a message..."
        disabled={isDisabled}
        className={cn(
          "flex-1 px-4 py-2 text-sm rounded-md border bg-background",
          "focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2",
          "placeholder:text-muted-foreground",
          "disabled:opacity-50 disabled:cursor-not-allowed"
        )}
        data-testid="input-text-message"
        aria-label="Type a message to send"
      />
      <Button
        type="button"
        size="icon"
        onClick={handleSubmit}
        disabled={isDisabled || !value.trim()}
        data-testid="button-send-message"
        aria-label="Send message"
      >
        <Send className="h-4 w-4" />
      </Button>
    </div>
  );
}
