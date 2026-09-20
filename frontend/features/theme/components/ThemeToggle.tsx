"use client";

import { Moon, Sun } from "lucide-react";

import Tooltip from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { useT } from "@/features/i18n/context/LanguageContext";
import { useTheme } from "../context/ThemeContext";

/**
 * Single-button light/dark switch. Shows the icon of the theme you'd get by
 * clicking — a moon while you're in light mode — which is the convention
 * users already read fastest.
 */
export default function ThemeToggle({ className = "" }: { className?: string }) {
  const t = useT();
  const { theme, toggleTheme } = useTheme();
  const goingDark = theme === "light";

  return (
    <Tooltip content={t(goingDark ? "theme.toDark" : "theme.toLight")}>
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={t(goingDark ? "theme.toDark" : "theme.toLight")}
        aria-pressed={!goingDark}
        className={cn(
          "flex h-9 w-9 items-center justify-center rounded-xl border border-ink-200 text-ink-500 transition-colors hover:bg-ink-100 hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand",
          className
        )}
      >
        {goingDark ? (
          <Moon className="h-4 w-4" />
        ) : (
          <Sun className="h-4 w-4" />
        )}
      </button>
    </Tooltip>
  );
}
