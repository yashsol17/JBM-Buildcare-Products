"use client";

import { useEffect } from "react";
import Link from "next/link";
import { LogIn, UserPlus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { withNext } from "../utils/nextParam";
import { useT } from "@/features/i18n/context/LanguageContext";

interface SignInPromptProps {
  open: boolean;
  onClose: () => void;
  /** What the visitor was trying to do, e.g. "add this to your cart". */
  action: string;
  /** Path to return to once they've signed in — usually the current page. */
  next: string;
}

/**
 * Shown in place of bouncing a guest straight to /login.
 *
 * Browsing is deliberately open to guests, so the first time an account is
 * actually needed shouldn't feel like being thrown out of the shop: the
 * product stays on screen behind the prompt, and both routes out carry a
 * `next` so signing in or signing up returns them to exactly this page.
 */
export default function SignInPrompt({
  open,
  onClose,
  action,
  next,
}: SignInPromptProps) {
  const t = useT();
  // Escape closes it, matching what a dialog is expected to do.
  useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="signin-prompt-title"
        aria-describedby="signin-prompt-description"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-sm rounded-2xl bg-surface p-6 shadow-xl"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex shrink-0 rounded-xl bg-brand-solid/[0.08] p-2.5 text-brand">
              <LogIn className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="signin-prompt-title"
                className="text-lg font-semibold text-ink-800"
              >
                {t("auth.signInToContinue")}
              </h2>
              <p
                id="signin-prompt-description"
                className="mt-1 text-sm text-ink-500"
              >
                {t("auth.needAccountFor", { action })}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label={t("common.close")}
            className="shrink-0 text-ink-400 hover:text-ink-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="mt-5 space-y-2">
          <Link href={withNext("/login", next)} className="block">
            <Button className="h-11 w-full rounded-xl bg-brand-solid hover:bg-brand-solid-hover">
              <LogIn className="mr-1.5 h-4 w-4" /> {t("auth.signIn")}
            </Button>
          </Link>

          <Link href={withNext("/register", next)} className="block">
            <Button variant="outline" className="h-11 w-full rounded-xl">
              <UserPlus className="mr-1.5 h-4 w-4" /> {t("auth.signUp")}
            </Button>
          </Link>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-3 w-full text-center text-sm text-ink-500 hover:text-ink-700 hover:underline"
        >
          {t("auth.keepBrowsing")}
        </button>
      </div>
    </div>
  );
}
