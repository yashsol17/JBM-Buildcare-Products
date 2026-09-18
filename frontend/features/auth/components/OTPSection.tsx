"use client";

import { useEffect, useRef, useState } from "react";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useT } from "@/features/i18n/context/LanguageContext";

interface OTPSectionProps {
  length?: number;
  onComplete: (code: string) => void;
  onResend: () => Promise<void> | void;
  cooldownSeconds?: number;
  disabled?: boolean;
  errorMessage?: string;
}

export default function OTPSection({
  length = 6,
  onComplete,
  onResend,
  cooldownSeconds = 60,
  disabled = false,
  errorMessage,
}: OTPSectionProps) {
  const t = useT();
  const [digits, setDigits] = useState<string[]>(Array(length).fill(""));
  const [cooldown, setCooldown] = useState(cooldownSeconds);
  const [resending, setResending] = useState(false);
  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => setCooldown((c) => c - 1), 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  const focusInput = (index: number) => {
    inputRefs.current[index]?.focus();
  };

  const handleChange = (index: number, value: string) => {
    const digit = value.replace(/\D/g, "").slice(-1);

    const next = [...digits];
    next[index] = digit;
    setDigits(next);

    if (digit && index < length - 1) {
      focusInput(index + 1);
    }

    if (next.every((d) => d !== "")) {
      onComplete(next.join(""));
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      focusInput(index - 1);
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");

    if (!pasted) return;

    e.preventDefault();

    const next = Array(length).fill("");
    for (let i = 0; i < Math.min(pasted.length, length); i++) {
      next[i] = pasted[i];
    }
    setDigits(next);

    const lastFilled = Math.min(pasted.length, length) - 1;
    focusInput(lastFilled >= 0 ? lastFilled : 0);

    if (next.every((d) => d !== "")) {
      onComplete(next.join(""));
    }
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;

    setResending(true);
    try {
      await onResend();
      setDigits(Array(length).fill(""));
      focusInput(0);
      setCooldown(cooldownSeconds);
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="space-y-2">
        <Label>{t("auth.verificationCode")}</Label>

        {/* A grid of equal fractional columns — instead of fixed-width boxes
            in a `flex justify-between` — so the row always fits the card's
            actual width instead of overflowing it on narrower containers
            (e.g. right around the lg breakpoint, where the two-column auth
            layout leaves less room than the boxes' combined fixed width). */}
        <div
          className="grid gap-2"
          style={{ gridTemplateColumns: `repeat(${length}, minmax(0, 1fr))` }}
        >
          {digits.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputRefs.current[index] = el;
              }}
              type="text"
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={1}
              value={digit}
              disabled={disabled}
              onChange={(e) => handleChange(index, e.target.value)}
              onKeyDown={(e) => handleKeyDown(index, e)}
              onPaste={handlePaste}
              className={cn(
                "aspect-square w-full min-w-0 rounded-xl border border-input text-center text-lg font-semibold outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-50",
                errorMessage && "border-destructive"
              )}
            />
          ))}
        </div>

        {errorMessage && (
          <p className="text-sm text-destructive">{errorMessage}</p>
        )}
      </div>

      <button
        type="button"
        onClick={handleResend}
        disabled={cooldown > 0 || resending}
        className="text-sm font-medium text-brand hover:underline disabled:cursor-not-allowed disabled:text-ink-400 disabled:no-underline"
      >
        {cooldown > 0
          ? `Resend code in ${cooldown}s`
          : resending
            ? t("auth.resending")
            : t("auth.resendCode")}
      </button>
    </div>
  );
}
