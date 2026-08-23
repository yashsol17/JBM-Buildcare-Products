"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  ReactNode,
} from "react";

import { Language, LANGUAGES, TranslationKey, translations } from "../translations";

/** Shared with the pre-paint script in the root layout — keep the two in sync. */
export const LANGUAGE_STORAGE_KEY = "jbm.lang";

type Vars = Record<string, string | number>;

interface LanguageContextValue {
  language: Language;
  setLanguage: (language: Language) => void;
  /** Translate a key, optionally filling {placeholders}. */
  t: (key: TranslationKey, vars?: Vars) => string;
}

const LanguageContext = createContext<LanguageContextValue | undefined>(
  undefined
);

const fill = (text: string, vars?: Vars) =>
  vars
    ? text.replace(/\{(\w+)\}/g, (match, name: string) =>
        name in vars ? String(vars[name]) : match
      )
    : text;

export function LanguageProvider({ children }: { children: ReactNode }) {
  // English is the default. The pre-paint script has already stamped any
  // stored choice onto <html lang>, so read it back from there rather than
  // from storage — that way the two can never disagree.
  const [language, setLanguageState] = useState<Language>("en");

  useEffect(() => {
    const stamped = document.documentElement.lang;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setLanguageState(
      LANGUAGES.some((l) => l.code === stamped) ? (stamped as Language) : "en"
    );
  }, []);

  const setLanguage = useCallback((next: Language) => {
    setLanguageState(next);
    // Screen readers and the browser's own translate prompt both key off this.
    document.documentElement.lang = next;

    try {
      window.localStorage.setItem(LANGUAGE_STORAGE_KEY, next);
    } catch {
      // Private browsing — the choice still applies for this session.
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey, vars?: Vars) => {
      // Falling back to English rather than showing the raw key means a
      // missing translation degrades to something readable, not to debris.
      const entry = translations[key];
      return fill(entry[language] || entry.en, vars);
    },
    [language]
  );

  return (
    <LanguageContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const ctx = useContext(LanguageContext);

  if (!ctx) {
    throw new Error("useLanguage must be used within a LanguageProvider");
  }

  return ctx;
}

/** Convenience for components that only need the translate function. */
export const useT = () => useLanguage().t;
