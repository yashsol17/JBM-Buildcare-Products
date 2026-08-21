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
  className?: string;
  priority?: boolean;
}

export default function BrandLogo({
  size = "md",
  markOnly = false,
  withDivider = false,
  tagline,
  className = "",
  priority = false,
}: BrandLogoProps) {
  const px = MARK_SIZES[size];

  return (
    <span className={`inline-flex items-center gap-3 ${className}`}>
      <Image
        src="/images/logos/dolphin-mark.png"
        alt="JBM Buildcare Products"
        width={px}
        height={px}
        priority={priority}
        className="shrink-0 object-contain"
      />

      {!markOnly && (
        <>
          {withDivider && (
            <span aria-hidden className="h-8 w-px shrink-0 bg-slate-200" />
          )}
          <span className="flex flex-col leading-tight">
            <span className={`font-bold text-[#214B8F] ${TEXT_CLASSES[size]}`}>
              JBM Buildcare Products
            </span>
            {tagline && (
              <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-slate-500">
                {tagline}
              </span>
            )}
          </span>
        </>
      )}
    </span>
  );
}
