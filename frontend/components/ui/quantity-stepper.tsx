"use client";

import { useEffect, useState } from "react";
import { Minus, Plus } from "lucide-react";

import { useT } from "@/features/i18n/context/LanguageContext";

interface QuantityStepperProps {
  value: number;
  min?: number;
  max?: number;
  disabled?: boolean;
  onChange: (value: number) => void;
}

export default function QuantityStepper({
  value,
  min = 1,
  max = 99,
  disabled = false,
  onChange,
}: QuantityStepperProps) {
  const t = useT();
  const [text, setText] = useState(String(value));

  useEffect(() => {
    // Mirror external changes (e.g. the cart syncing back a clamped quantity)
    // into the text field, without clobbering what the user is mid-way typing.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setText(String(value));
  }, [value]);

  const clamp = (n: number) => Math.min(max, Math.max(min, n));

  const commit = (raw: string) => {
    const digits = raw.replace(/\D/g, "");
    const next = digits === "" ? min : clamp(Number(digits));
    setText(String(next));
    if (next !== value) onChange(next);
  };

  const buttonClass =
    "flex h-10 w-10 shrink-0 items-center justify-center text-ink-600 transition-colors hover:bg-ink-100 disabled:cursor-not-allowed disabled:opacity-40";

  return (
    <div className="inline-flex items-center overflow-hidden rounded-xl border border-ink-200">
      <button
        type="button"
        disabled={disabled || value <= min}
        onClick={() => onChange(clamp(value - 1))}
        aria-label={t("common.decreaseQty")}
        className={buttonClass}
      >
        <Minus className="h-4 w-4" />
      </button>

      <input
        type="text"
        inputMode="numeric"
        value={text}
        disabled={disabled}
        aria-label={t("common.quantity")}
        onChange={(e) => setText(e.target.value.replace(/\D/g, ""))}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            e.currentTarget.blur();
          }
        }}
        className="h-10 w-12 border-x border-ink-200 text-center text-base font-medium text-ink-800 outline-none focus:bg-ink-50 disabled:opacity-50"
      />

      <button
        type="button"
        disabled={disabled || value >= max}
        onClick={() => onChange(clamp(value + 1))}
        aria-label={t("common.increaseQty")}
        className={buttonClass}
      >
        <Plus className="h-4 w-4" />
      </button>
    </div>
  );
}
