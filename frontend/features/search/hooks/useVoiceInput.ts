"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { useLanguage } from "@/features/i18n/context/LanguageContext";
import type { Language } from "@/features/i18n/translations";

/**
 * Dictation for the search boxes, using the browser's built-in Web Speech API.
 *
 * Deliberately not a cloud speech service: this runs in the browser, costs
 * nothing per query, needs no API key, and no audio is sent anywhere by us.
 * The trade-off is that support is not universal — Chrome, Edge and Safari
 * have it, Firefox does not — so `supported` is exposed and the caller hides
 * the button entirely rather than showing one that does nothing.
 */

// The API is still vendor-prefixed in most browsers and isn't in the DOM lib.
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  start: () => void;
  stop: () => void;
  abort: () => void;
  onresult: ((event: SpeechRecognitionEventLike) => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  onend: (() => void) | null;
}

interface SpeechRecognitionEventLike {
  results: ArrayLike<ArrayLike<{ transcript: string }> & { isFinal: boolean }>;
  resultIndex: number;
}

type RecognitionCtor = new () => SpeechRecognitionLike;

const getRecognitionCtor = (): RecognitionCtor | null => {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: RecognitionCtor;
    webkitSpeechRecognition?: RecognitionCtor;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
};

/**
 * Speech locales. Indian English rather than en-US: the vocabulary here is
 * Indian place names, rupee amounts and product names said with Indian
 * pronunciation, which en-US transcribes noticeably worse.
 */
const SPEECH_LOCALE: Record<Language, string> = {
  en: "en-IN",
  hi: "hi-IN",
  mr: "mr-IN",
};

export type VoiceError = "denied" | "no-speech" | "failed" | null;

interface UseVoiceInputOptions {
  /** Called with the final transcript once the user stops speaking. */
  onResult: (transcript: string) => void;
}

export const useVoiceInput = ({ onResult }: UseVoiceInputOptions) => {
  const { language } = useLanguage();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [error, setError] = useState<VoiceError>(null);

  const recognitionRef = useRef<SpeechRecognitionLike | null>(null);

  // Held in a ref so `start` doesn't have to be rebuilt every time the caller
  // passes a new inline callback — recognition would otherwise be torn down
  // and restarted mid-sentence. Written in an effect, not during render.
  const onResultRef = useRef(onResult);
  useEffect(() => {
    onResultRef.current = onResult;
  }, [onResult]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setSupported(getRecognitionCtor() !== null);
  }, []);

  // Stop listening if the component goes away mid-utterance, otherwise the
  // mic indicator stays on in the browser chrome after navigating.
  useEffect(() => {
    return () => recognitionRef.current?.abort();
  }, []);

  const stop = useCallback(() => {
    recognitionRef.current?.stop();
    setListening(false);
  }, []);

  const start = useCallback(() => {
    const Ctor = getRecognitionCtor();
    if (!Ctor) return;

    // A second tap while listening should stop, not stack a second session.
    if (recognitionRef.current) {
      recognitionRef.current.abort();
      recognitionRef.current = null;
    }

    setError(null);

    const recognition = new Ctor();
    recognition.lang = SPEECH_LOCALE[language];
    recognition.continuous = false;
    // Interim results let the box fill in as the person speaks, which makes
    // it obvious the mic is working rather than appearing frozen.
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event) => {
      let transcript = "";
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        transcript += event.results[i]?.[0]?.transcript ?? "";
      }
      if (transcript.trim()) onResultRef.current(transcript.trim());
    };

    recognition.onerror = (event) => {
      setError(
        event.error === "not-allowed" || event.error === "service-not-allowed"
          ? "denied"
          : event.error === "no-speech"
            ? "no-speech"
            : "failed"
      );
      setListening(false);
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;

    try {
      recognition.start();
      setListening(true);
    } catch {
      // start() throws if called twice in the same tick.
      setError("failed");
      setListening(false);
    }
  }, [language]);

  const toggle = useCallback(() => {
    if (listening) stop();
    else start();
  }, [listening, start, stop]);

  return { supported, listening, error, toggle, stop, clearError: () => setError(null) };
};
