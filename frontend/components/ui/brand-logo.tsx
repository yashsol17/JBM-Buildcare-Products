import Image from "next/image";

/**
 * The Dolphin circular mark plus the company wordmark.
 *
 * Single source of truth for brand presentation so the header, footer, auth
 * pages and back-office all stay consistent.
 */

const MARK_SIZES = {
  sm: 32,
  md: 44,
  lg: 64,
} as const;

const TEXT_CLASSES = {
  sm: "text-base",
  md: "text-xl",
  lg: "text-2xl",
} as const;

interface BrandLogoProps {
  size?: keyof typeof MARK_SIZES;
  /** Hide the wordmark and show the mark alone (tight spaces, mobile). */
  markOnly?: boolean;
  /** Vertical divider between mark and wordmark, as on the storefront header. */
  withDivider?: boolean;
  /** Small caption below the wordmark, e.g. a brand tagline. */
  tagline?: string;
  /**
   * "onDark" is for placing the logo on the brand-blue (or any dark) surface:
   * white wordmark, and the mark sits on a white badge — the mark's own dark
   * blue would otherwise disappear into the background.
   */
  tone?: "default" | "onDark";
  className?: string;
  priority?: boolean;
}

export default function BrandLogo({
  size = "md",
  markOnly = false,
  withDivider = false,
  tagline,
  tone = "default",
  className = "",
  priority = false,
}: BrandLogoProps) {
  const px = MARK_SIZES[size];
  const onDark = tone === "onDark";

  const mark = (
    <Image
      src="/images/logos/dolphin-mark.png"
      alt="JBM Buildcare Products"
      width={px}
      height={px}
      priority={priority}
      className="shrink-0 object-contain"
    />
  );

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      {onDark ? (
        <span className="inline-flex shrink-0 items-center justify-center rounded-full bg-white p-1.5 shadow-sm">
          {mark}
        </span>
      ) : (
        mark
      )}

      {!markOnly && (
        <>
          {withDivider && (
            <span
              aria-hidden
              className={`h-8 w-px shrink-0 ${onDark ? "bg-white/30" : "bg-ink-200"}`}
            />
          )}
          <span className="flex flex-col leading-tight">
            <span
              className={`font-bold ${onDark ? "text-white" : "text-brand"} ${TEXT_CLASSES[size]}`}
            >
              JBM Buildcare Products
            </span>
            {tagline && (
              <span
                className={`mt-0.5 text-[11px] font-medium uppercase tracking-wider ${onDark ? "text-white/70" : "text-ink-500"}`}
              >
                {tagline}
              </span>
            )}
          </span>
        </>
      )}
    </span>
  );
}
