import { cn } from "@/lib/utils";

interface SpinnerProps {
  className?: string;
  /** Optional label shown beside the spinner, e.g. "Loading..." */
  label?: string;
}

/**
 * A small, smooth loading indicator — a single rotating ring rather than a
 * spinner built from multiple animated parts, so it stays legible (and
 * cheap to render) at the small sizes it's usually used at.
 */
export function Spinner({ className, label }: SpinnerProps) {
  return (
    <span
      role="status"
      aria-live="polite"
      className="inline-flex items-center gap-2"
    >
      <span
        className={cn(
          "h-4 w-4 animate-spin rounded-full border-2 border-ink-200 border-t-brand",
          className
        )}
      />
      {label && <span className="text-sm text-ink-400">{label}</span>}
      <span className="sr-only">{label ?? "Loading"}</span>
    </span>
  );
}

/** Centered, larger variant for a page or panel's main loading state. */
export function SpinnerBlock({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-10 text-ink-400">
      <span className="h-5 w-5 animate-spin rounded-full border-2 border-ink-200 border-t-brand" />
      <span className="text-sm">{label}</span>
    </div>
  );
}
