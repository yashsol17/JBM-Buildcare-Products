"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Check, Languages } from "lucide-react";

import { cn } from "@/lib/utils";
import { LANGUAGES } from "../translations";
import { useLanguage } from "../context/LanguageContext";

/**
 * Language picker.
 *
 * Every option is written in its own language — English / हिंदी / मराठी — so a
 * reader who can't read English can still find their own. That is the whole
 * point of the control, which is why it shows text rather than a flag (flags
 * mean countries, not languages, and India has many of both).
 *
 * With three options a cycling button would make the user click blind, so this
 * is a small menu instead: the trigger names the language you are in now, and
 * the list shows what you can switch to.
 */
export default function LanguageToggle({ className = "" }: { className?: string }) {
  const { language, setLanguage, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  // Which edge of the trigger the menu lines up with. It opens right-aligned;
  // where that would push it off the left of the screen (the trigger sits at
  // the left edge inside the mobile menu), it flips to left-aligned instead.
  const [align, setAlign] = useState<"right" | "left">("right");

  const current = LANGUAGES.find((l) => l.code === language) ?? LANGUAGES[0];

  useLayoutEffect(() => {
    if (!open) {
      setAlign("right");
      return;
    }
    const rect = menuRef.current?.getBoundingClientRect();
    if (rect && rect.left < 8) setAlign("left");
  }, [open]);

  useEffect(() => {
    if (!open) return;

    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  return (
    <div ref={rootRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t("language.choose")}
        title={t("language.choose")}
        className={cn(
          "flex h-9 items-center gap-1.5 rounded-xl border border-ink-200 px-2.5 text-sm font-medium text-ink-600 transition-colors hover:bg-ink-100 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          className
        )}
      >
        <Languages className="h-4 w-4 shrink-0" />
        <span>{current.label}</span>
      </button>

      {open && (
        <div
          ref={menuRef}
          role="menu"
          aria-label={t("language.label")}
          className={cn(
            "absolute top-full z-50 mt-2 min-w-40 max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl border border-ink-200 bg-surface py-1 shadow-lg",
            align === "right" ? "right-0" : "left-0"
          )}
        >
          {LANGUAGES.map((option) => {
            const active = option.code === language;
            return (
              <button
                key={option.code}
                type="button"
                role="menuitemradio"
                aria-checked={active}
                lang={option.code}
                onClick={() => {
                  setLanguage(option.code);
                  setOpen(false);
                }}
                className={cn(
                  "flex w-full items-center gap-2 px-3 py-2 text-left text-sm transition-colors hover:bg-ink-100",
                  active ? "font-semibold text-brand" : "text-ink-700"
                )}
              >
                <Check
                  className={cn("h-4 w-4 shrink-0", active ? "opacity-100" : "opacity-0")}
                />
                <span>{option.label}</span>
                {/* The English name too, so an English-reading admin setting a
                    device up for someone else knows which is which. */}
                {option.code !== "en" && (
                  <span className="ml-auto text-xs text-ink-400">{option.english}</span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
