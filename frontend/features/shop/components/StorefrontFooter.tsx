"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import BrandLogo from "@/components/ui/brand-logo";
import { COMPANY, COMPANY_ADDRESS_FULL, MAP_DIRECTIONS_URL } from "@/lib/company";
import { useT } from "@/features/i18n/context/LanguageContext";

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
