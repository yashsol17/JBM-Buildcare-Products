"use client";

import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import BrandLogo from "@/components/ui/brand-logo";
import { COMPANY } from "@/lib/company";
import { useT } from "@/features/i18n/context/LanguageContext";

export default function StorefrontFooter() {
  const t = useT();

  return (
    <footer className="border-t-2 border-brand/15 bg-ink-100">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-3 max-w-xs text-sm text-ink-500">
              {t("footer.blurb")}
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm text-ink-500">
            <p className="font-semibold text-ink-700">{t("footer.getInTouch")}</p>
            <a
              href={COMPANY.phoneHref}
              className="flex items-center gap-2 hover:text-brand"
            >
              <Phone className="h-4 w-4 shrink-0" /> {COMPANY.phoneDisplay}
            </a>
            <a
              href={COMPANY.emailHref}
              className="flex items-center gap-2 break-all hover:text-brand"
            >
              <Mail className="h-4 w-4 shrink-0" /> {COMPANY.emailDisplay}
            </a>
            <p className="flex max-w-xs items-start gap-2">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                {COMPANY.addressLine1}
                <br />
                {COMPANY.addressLine2}
              </span>
            </p>
          </div>

          <nav className="flex flex-col gap-2 text-sm text-ink-500">
            <Link href="/about" className="hover:text-brand">
              {t("nav.about")}
            </Link>
            <Link href="/contact" className="hover:text-brand">
              {t("nav.contact")}
            </Link>
            <Link href="/terms" className="hover:text-brand">
              {t("footer.terms")}
            </Link>
            <Link href="/privacy" className="hover:text-brand">
              {t("footer.privacy")}
            </Link>
            <Link href="/refund-policy" className="hover:text-brand">
              {t("footer.refund")}
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-1 border-t border-ink-200 pt-4 text-sm text-ink-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY.name}.{" "}
            {t("footer.rights")}
          </p>
          <p>GSTIN: {COMPANY.gstin}</p>
        </div>
      </div>
    </footer>
  );
}
