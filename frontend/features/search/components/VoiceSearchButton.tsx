"use client";

import { Mic } from "lucide-react";

import Tooltip from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useT } from "@/features/i18n/context/LanguageContext";
import { useVoiceInput } from "../hooks/useVoiceInput";

interface VoiceSearchButtonProps {
  /** Receives the transcript as the person speaks, then the final text. */
  onTranscript: (text: string) => void;
  className?: string;
}

/**
 * Mic button that sits inside a search field.
 *
 * Renders nothing at all where the browser has no speech support (Firefox),
 * rather than showing a control that silently fails — an inert mic is worse
 * than no mic. Dictates in whichever language the site is currently set to.
 */
export default function VoiceSearchButton({
  onTranscript,
  className = "",
}: VoiceSearchButtonProps) {
  const t = useT();
  const { supported, listening, error, toggle, clearError } = useVoiceInput({
    onResult: onTranscript,
  });

  if (!supported) return null;

  const label = listening
    ? t("search.voiceStop")
    : error === "denied"
      ? t("search.voiceDenied")
      : t("search.voiceStart");

  return (
    <Tooltip content={label} side="top">
      <button
        type="button"
        onClick={() => {
          clearError();
          toggle();
        }}
        aria-label={label}
        aria-pressed={listening}
        className={cn(
          "flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          listening
            ? "bg-brand-accent/15 text-brand-accent"
            : error
              ? "text-destructive hover:bg-destructive/10"
              : "text-ink-400 hover:bg-ink-100 hover:text-brand",
          className
        )}
      >
        <Mic className="h-4 w-4" />
        {/* A quiet pulse is the only thing that tells a user the mic is
            actually open, since there's no waveform to show. */}
        {listening && (
          <span
            aria-hidden
            className="absolute h-7 w-7 animate-ping rounded-lg bg-brand-accent/25"
          />
        )}
      </button>
    </Tooltip>
  );
}
