import Link from "next/link";
import { Mail, MapPin, Phone } from "lucide-react";

import BrandLogo from "@/components/ui/brand-logo";
import { COMPANY } from "@/lib/company";

export default function StorefrontFooter() {
  return (
    <footer className="border-t-2 border-[#214B8F]/15 bg-slate-100">
      <div className="mx-auto max-w-6xl px-4 py-10">
        <div className="flex flex-col gap-8 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <BrandLogo size="sm" />
            <p className="mt-3 max-w-xs text-sm text-slate-500">
              Trusted bonding agents, plasters and wall finishing solutions for
              modern construction.
            </p>
          </div>

          <div className="flex flex-col gap-2 text-sm text-slate-500">
            <p className="font-semibold text-slate-700">Get in touch</p>
            <a
              href={COMPANY.phoneHref}
              className="flex items-center gap-2 hover:text-[#214B8F]"
            >
              <Phone className="h-4 w-4 shrink-0" /> {COMPANY.phoneDisplay}
            </a>
            <a
              href={COMPANY.emailHref}
              className="flex items-center gap-2 break-all hover:text-[#214B8F]"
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

          <nav className="flex flex-col gap-2 text-sm text-slate-500">
            <Link href="/about" className="hover:text-[#214B8F]">
              About Us
            </Link>
            <Link href="/contact" className="hover:text-[#214B8F]">
              Contact Us
            </Link>
            <Link href="/terms" className="hover:text-[#214B8F]">
              Terms &amp; Conditions
            </Link>
            <Link href="/privacy" className="hover:text-[#214B8F]">
              Privacy Policy
            </Link>
            <Link href="/refund-policy" className="hover:text-[#214B8F]">
              Refund &amp; Cancellation
            </Link>
          </nav>
        </div>

        <div className="mt-6 flex flex-col gap-1 border-t border-slate-200 pt-4 text-sm text-slate-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            &copy; {new Date().getFullYear()} {COMPANY.name}. All rights
            reserved.
          </p>
          <p>GSTIN: {COMPANY.gstin}</p>
        </div>
      </div>
    </footer>
  );
}
