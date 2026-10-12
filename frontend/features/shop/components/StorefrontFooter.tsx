"use client";

import Link from "next/link";
import type { CSSProperties } from "react";
import { Mail, MapPin, Phone } from "lucide-react";

import BrandLogo from "@/components/ui/brand-logo";
import Tooltip from "@/components/ui/tooltip";
import { COMPANY, COMPANY_ADDRESS_FULL, MAP_DIRECTIONS_URL } from "@/lib/company";
import { useT } from "@/features/i18n/context/LanguageContext";

// Lucide's "Apple" icon is a literal fruit, not the brand mark — these two
// are the actual recognizable logos (hand-drawn paths, not a fetched image),
// monochrome to match every other icon in this footer rather than Apple's
// or Google's own brand colors, which would clash with the frosted-glass
// blue palette here.
function AppleLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12.152 6.896c-.948 0-2.415-1.078-3.96-1.04-2.04.027-3.91 1.183-4.961 3.014-2.117 3.675-.546 9.103 1.519 12.09 1.013 1.454 2.208 3.09 3.792 3.039 1.52-.065 2.09-.987 3.935-.987 1.831 0 2.35.987 3.96.948 1.637-.026 2.676-1.48 3.676-2.948 1.156-1.688 1.636-3.325 1.662-3.415-.039-.013-3.182-1.221-3.22-4.857-.026-3.04 2.48-4.494 2.597-4.559-1.429-2.09-3.623-2.324-4.39-2.376-2-.156-3.675 1.09-4.61 1.09zm3.32-3.038c.69-.835 1.065-2.02 1.014-3.183-.98.052-2.155.67-2.855 1.498-.6.75-1.129 2.064-.998 3.13.973.078 1.976-.52 2.84-1.445z" />
    </svg>
  );
}

function GooglePlayLogo({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M22.018 13.298l-3.919 2.218-3.515-3.493 3.543-3.521 3.891 2.202a1.49 1.49 0 010 2.594zM1.337.924a1.486 1.486 0 00-.112.568v21.017c0 .217.045.419.124.6l11.155-11.087L1.337.924zm12.207 10.065l3.258-3.238L3.45.195a1.466 1.466 0 00-.946-.179l11.04 10.973zm0 2.067l-11 10.933c.298.036.612-.016.906-.183l13.324-7.54-3.23-3.21z" />
    </svg>
  );
}

const LINK_CLASS =
  "transition-colors hover:text-[#0d2244] hover:underline underline-offset-4";

// The footer's blue is written out rather than taken from the theme token,
// which shifts between light and dark mode. The top edge fades from nothing
// into it, so the footer dissolves out of the page instead of starting with a
// hard line. The panel is light frosted glass with fixed navy text (not theme
// colours, which flip in dark mode), so it reads the same in either theme.
const FOOTER_FADE =
  "linear-gradient(to bottom, rgba(44,120,189,0) 0px, rgba(44,120,189,0.55) 56px, rgba(44,120,189,0.92) 110px, #2C78BD 170px)";

// Fades the skyline out toward the top, so the buildings rise out of the
// bottom of the footer and never sit behind the text at the top of the panel.
const SKYLINE_MASK = "linear-gradient(to bottom, transparent 0%, black 40%)";

// Window lights scattered over the skyline's building facades (roughly
// y=130 to y=440 of the artwork's 440-tall viewBox, i.e. the lower ~60% of
// this box — above that is rooftops, nothing to light up). Fixed, not
// Math.random(): random values generated at render time would differ
// between the server-rendered and client-hydrated output and React would
// flag a hydration mismatch. left/bottom are percentages of the skyline
// box; duration/delay (seconds) just need to look scattered, not be truly
// random.
const CITY_LIGHTS: { left: number; bottom: number; duration: number; delay: number }[] = [
  { left: 3, bottom: 22, duration: 6.5, delay: 0.2 },
  { left: 7, bottom: 42, duration: 8.2, delay: 2.1 },
  { left: 11, bottom: 12, duration: 5.8, delay: 1.4 },
  { left: 15, bottom: 34, duration: 7.4, delay: 3.6 },
  { left: 19, bottom: 50, duration: 6.1, delay: 0.8 },
  { left: 24, bottom: 18, duration: 9, delay: 4.2 },
  { left: 28, bottom: 38, duration: 7, delay: 1.9 },
  { left: 33, bottom: 28, duration: 6.8, delay: 2.7 },
  { left: 37, bottom: 46, duration: 8.6, delay: 0.5 },
  { left: 41, bottom: 15, duration: 5.5, delay: 3.1 },
  { left: 46, bottom: 36, duration: 7.9, delay: 1.1 },
  { left: 50, bottom: 24, duration: 6.3, delay: 4.6 },
  { left: 54, bottom: 44, duration: 8.4, delay: 2.4 },
  { left: 58, bottom: 14, duration: 6.9, delay: 0.3 },
  { left: 63, bottom: 32, duration: 7.6, delay: 3.3 },
  { left: 67, bottom: 48, duration: 5.9, delay: 1.7 },
  { left: 71, bottom: 20, duration: 8.8, delay: 2.9 },
  { left: 76, bottom: 40, duration: 6.4, delay: 0.6 },
  { left: 80, bottom: 26, duration: 7.2, delay: 3.9 },
  { left: 85, bottom: 45, duration: 8.1, delay: 1.3 },
  { left: 89, bottom: 16, duration: 6.6, delay: 4.4 },
  { left: 93, bottom: 35, duration: 7.5, delay: 2.2 },
  { left: 96, bottom: 23, duration: 5.7, delay: 0.9 },
];

/** A contact line: a round frosted badge holding the icon, then the text. */
function ContactRow({
  icon: Icon,
  href,
  external,
  label,
  children,
}: {
  icon: typeof Phone;
  href: string;
  external?: boolean;
  label?: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      aria-label={label}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      className={`flex items-center gap-3 ${LINK_CLASS}`}
    >
      <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-white/80 ring-1 ring-[#214B8F]/25">
        <Icon className="h-4 w-4 text-[#214B8F]" />
      </span>
      <span className="min-w-0 break-words">{children}</span>
    </a>
  );
}

export default function StorefrontFooter() {
  const t = useT();

  return (
    <footer
      data-storefront-footer
      className="relative mt-4 overflow-hidden pt-24 text-[#1f3a63]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: FOOTER_FADE }}
      />

      {/* City skyline behind the glass: crisp where it shows around the edges
          of the panel, soft and foggy where the panel frosts it. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[440px] bg-cover bg-bottom bg-no-repeat opacity-95"
        style={{
          backgroundImage: "url('/images/backgrounds/footer-skyline.svg')",
          maskImage: SKYLINE_MASK,
          WebkitMaskImage: SKYLINE_MASK,
        }}
      />

      {/* Window lights flickering over the skyline, so it reads as a living
          city rather than a static graphic. Same fade mask as the skyline
          itself, so lights never appear to float above the rooftops. */}
      <div
        aria-hidden
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[440px]"
        style={{ maskImage: SKYLINE_MASK, WebkitMaskImage: SKYLINE_MASK }}
      >
        {CITY_LIGHTS.map((light, i) => (
          <span
            key={i}
            className="city-light"
            style={
              {
                left: `${light.left}%`,
                bottom: `${light.bottom}%`,
                "--duration": `${light.duration}s`,
                "--delay": `${light.delay}s`,
              } as CSSProperties
            }
          />
        ))}
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-8">
        <div className="relative overflow-hidden rounded-3xl border border-white/60 bg-white/45 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35),inset_0_1px_0_rgba(255,255,255,0.8)] backdrop-blur-[4px]">
          {/* Glass sheen: a soft diagonal highlight across the pane. */}
          <div
            aria-hidden
            className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/45 via-white/5 to-transparent"
          />

          <div className="relative px-6 py-8 sm:px-10">
            <div className="grid gap-8 sm:grid-cols-[1.1fr_1.4fr_auto] sm:items-start">
              <div>
                <BrandLogo size="md" tone="onLight" />
                <p className="mt-4 max-w-xs text-sm text-[#2b4a7a]">
                  {t("footer.blurb")}
                </p>

                {/* Android links straight to the APK for now — there's no
                    Play Store listing yet (that's still an open task; see
                    project memory). Swap this href for the Play Store URL
                    once that's live. iOS has no app at all yet, so it's
                    shown but inert, not a broken/misleading link. Icon chip
                    treatment matches ContactRow just above, so this reads
                    as part of the same footer rather than a bolted-on
                    afterthought. */}
                <div className="mt-5 flex flex-wrap gap-2.5">
                  <a
                    href="/downloads/jbm-buildcare-android.apk"
                    download
                    className="group flex items-center gap-2.5 rounded-xl border border-[#214B8F]/20 bg-white/80 px-3.5 py-2 shadow-[0_1px_2px_rgba(15,23,42,0.04)] transition-all hover:-translate-y-0.5 hover:border-[#214B8F]/35 hover:bg-white hover:shadow-[0_6px_16px_-8px_rgba(15,23,42,0.25)]"
                  >
                    <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white ring-1 ring-[#214B8F]/20">
                      <GooglePlayLogo className="h-4 w-4 text-[#214B8F]" />
                    </span>
                    <span className="leading-tight">
                      <span className="block text-[10px] font-medium uppercase tracking-wide text-[#2b4a7a]">
                        Get it on
                      </span>
                      <span className="block text-sm font-semibold text-[#14305c]">
                        Android
                      </span>
                    </span>
                  </a>

                  <Tooltip content="iOS app coming soon">
                    <span className="flex cursor-not-allowed items-center gap-2.5 rounded-xl border border-[#214B8F]/10 bg-white/40 px-3.5 py-2 opacity-70">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-white/60 ring-1 ring-[#214B8F]/15">
                        <AppleLogo className="h-4 w-4 text-[#214B8F]" />
                      </span>
                      <span className="leading-tight">
                        <span className="block text-[10px] font-medium uppercase tracking-wide text-[#2b4a7a]">
                          Coming soon
                        </span>
                        <span className="block text-sm font-semibold text-[#14305c]">
                          iOS
                        </span>
                      </span>
                    </span>
                  </Tooltip>
                </div>
              </div>

              <div className="flex flex-col gap-3 text-sm">
                <p className="font-semibold text-[#14305c]">{t("footer.getInTouch")}</p>
                <ContactRow icon={Phone} href={COMPANY.phoneHref}>
                  {COMPANY.phoneDisplay}
                </ContactRow>
                <ContactRow icon={Mail} href={COMPANY.emailHref}>
                  {COMPANY.emailDisplay}
                </ContactRow>
                <ContactRow
                  icon={MapPin}
                  href={MAP_DIRECTIONS_URL}
                  external
                  label={`${t("contact.getDirections")}: ${COMPANY_ADDRESS_FULL}`}
                >
                  {COMPANY.addressLine1}
                  <br />
                  {COMPANY.addressLine2}
                </ContactRow>
              </div>

              <div className="sm:border-l sm:border-[#214B8F]/20 sm:pl-8">
                <nav className="flex flex-col gap-2 text-sm">
                  <Link href="/about" className={LINK_CLASS}>
                    {t("nav.about")}
                  </Link>
                  <Link href="/contact" className={LINK_CLASS}>
                    {t("nav.contact")}
                  </Link>
                  <Link href="/terms" className={LINK_CLASS}>
                    {t("footer.terms")}
                  </Link>
                  <Link href="/privacy" className={LINK_CLASS}>
                    {t("footer.privacy")}
                  </Link>
                  <Link href="/refund-policy" className={LINK_CLASS}>
                    {t("footer.refund")}
                  </Link>
                </nav>

                <p className="mt-6 hidden max-w-[11rem] text-base font-bold uppercase leading-snug tracking-wide text-[#214B8F]/50 sm:block">
                  {t("nav.tagline")}
                </p>
              </div>
            </div>

            <div className="mt-8 flex flex-col gap-1 border-t border-[#214B8F]/20 pt-4 text-sm text-[#2b4a7a] sm:flex-row sm:items-center sm:justify-between">
              <p>
                &copy; {new Date().getFullYear()} {COMPANY.name}.{" "}
                {t("footer.rights")}
              </p>
              <p>GSTIN: {COMPANY.gstin}</p>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
