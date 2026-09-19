"use client";

import Image from "next/image";
import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import BrandLogo from "@/components/ui/brand-logo";
import { COMPANY, COMPANY_ADDRESS_FULL, MAP_DIRECTIONS_URL } from "@/lib/company";
import { useT } from "@/features/i18n/context/LanguageContext";

const LINK_CLASS =
  "transition-colors hover:text-white hover:underline underline-offset-4";

// The footer's blue is written out rather than taken from the theme token,
// which shifts between light and dark mode. The top edge fades from nothing
// into it, so the footer dissolves out of the page instead of starting with a
// hard line, and everything on it is white so it reads the same either way.
const FOOTER_FADE =
  "linear-gradient(to bottom, rgba(44,120,189,0) 0px, rgba(44,120,189,0.55) 56px, rgba(44,120,189,0.92) 110px, #2C78BD 170px)";

export default function StorefrontFooter() {
  const t = useT();

  return (
    <footer
      data-storefront-footer
      className="relative mt-4 overflow-hidden pt-24 text-white/90"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{ background: FOOTER_FADE }}
      />

      {/* The same blueprint texture as the header and sign-in pages, so the
          glass panel below has something to frost. */}
      <div aria-hidden className="pointer-events-none absolute inset-0">
        <Image
          src="/images/backgrounds/construction-blueprint.png"
          alt=""
          fill
          className="object-cover opacity-[0.14]"
          style={{
            maskImage: "linear-gradient(to bottom, transparent 20%, black 75%)",
            WebkitMaskImage:
              "linear-gradient(to bottom, transparent 20%, black 75%)",
          }}
        />
      </div>

      <div className="relative z-10 mx-auto max-w-6xl px-4 pb-8">
        <div className="rounded-3xl border border-white/25 bg-white/10 px-6 py-8 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.45),inset_0_1px_0_rgba(255,255,255,0.25)] backdrop-blur-md sm:px-8">
          <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <BrandLogo size="md" tone="onDark" />
              <p className="mt-4 max-w-xs text-sm text-white/85">
                {t("footer.blurb")}
              </p>
            </div>

            <div className="flex flex-col gap-2 text-sm">
              <p className="font-semibold text-white">{t("footer.getInTouch")}</p>
              <a
                href={COMPANY.phoneHref}
                className={`flex items-center gap-2 ${LINK_CLASS}`}
              >
                <Phone className="h-4 w-4 shrink-0 text-white/80" /> {COMPANY.phoneDisplay}
              </a>
              <a
                href={COMPANY.emailHref}
                className={`flex items-center gap-2 break-all ${LINK_CLASS}`}
              >
                <Mail className="h-4 w-4 shrink-0 text-white/80" /> {COMPANY.emailDisplay}
              </a>
              <a
                href={MAP_DIRECTIONS_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`${t("contact.getDirections")}: ${COMPANY_ADDRESS_FULL}`}
                className={`flex max-w-xs items-start gap-2 ${LINK_CLASS}`}
              >
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-white/80" />
                <span>
                  {COMPANY.addressLine1}
                  <br />
                  {COMPANY.addressLine2}
                </span>
              </a>
            </div>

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
          </div>

          <div className="mt-8 flex flex-col gap-1 border-t border-white/25 pt-4 text-sm text-white/80 sm:flex-row sm:items-center sm:justify-between">
            <p>
              &copy; {new Date().getFullYear()} {COMPANY.name}.{" "}
              {t("footer.rights")}
            </p>
            <p>GSTIN: {COMPANY.gstin}</p>
          </div>
        </div>
      </div>
    </footer>
  );
}
