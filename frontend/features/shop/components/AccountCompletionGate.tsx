"use client";

import { useState } from "react";
import { usePathname } from "next/navigation";
import { Phone, ShieldCheck } from "lucide-react";

import { useAuth } from "@/features/auth/context/AuthContext";
import CompleteAccountModal from "@/features/auth/components/CompleteAccountModal";

/**
 * Covers accounts with a gap the platform now requires filled — mostly
 * Google sign-ins (no phone, no Terms/Privacy consent from Google) and
 * accounts created before either became mandatory. Skipped on /profile,
 * which has the same completion fields built into the page itself.
 */
export default function AccountCompletionGate() {
  const { user, loading } = useAuth();
  const pathname = usePathname();
  const [dismissed, setDismissed] = useState(false);

  const needsPhone = !!user && !user.phone;
  const needsTerms = !!user && !user.termsAcceptedAt;
  const needsCompletion = needsPhone || needsTerms;

  if (loading || !needsCompletion || pathname === "/profile") return null;

  return (
    <>
      <div className="bg-orange-50 px-4 py-2.5 text-center text-sm text-orange-800">
        <span className="inline-flex items-center gap-1.5">
          {needsPhone ? (
            <Phone className="h-4 w-4 shrink-0" />
          ) : (
            <ShieldCheck className="h-4 w-4 shrink-0" />
          )}
          {needsPhone && needsTerms
            ? "Please add a mobile number and accept our Terms & Privacy Policy."
            : needsPhone
              ? "Please add a mobile number to your profile."
              : "Please accept our Terms & Conditions and Privacy Policy."}
          <button
            type="button"
            onClick={() => setDismissed(false)}
            className="font-semibold underline underline-offset-2"
          >
            Complete now
          </button>
        </span>
      </div>

      {!dismissed && <CompleteAccountModal onClose={() => setDismissed(true)} />}
    </>
  );
}
