"use client";

import { useState } from "react";
import { Phone, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ApiError } from "@/lib/api";
import { isValidPhone, PHONE_ERROR } from "@/lib/validation";
import { useAuth } from "@/features/auth/context/AuthContext";
import { updateProfile } from "@/features/profile/api/profile.api";
import PolicyModal from "./PolicyModal";

interface CompleteAccountModalProps {
  onClose: () => void;
}

/**
 * Fills the gap Google sign-in leaves — Google never gives us a phone number
 * or Terms/Privacy consent — and also catches accounts created before either
 * became required. Shown once per session by ShopLayout; closing it just
 * hides it for this visit, the account-completion banner keeps nudging.
 */
export default function CompleteAccountModal({ onClose }: CompleteAccountModalProps) {
  const { user, setUser } = useAuth();
  const [phone, setPhone] = useState("");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  if (!user) return null;

  const needsPhone = !user.phone;
  const needsTerms = !user.termsAcceptedAt;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (needsPhone && !isValidPhone(phone)) {
      setError(PHONE_ERROR);
      return;
    }
    if (needsTerms && !acceptedTerms) {
      setError("You must accept the Terms & Conditions and Privacy Policy");
      return;
    }

    setSubmitting(true);
    try {
      const res = await updateProfile({
        ...(needsPhone ? { phone: phone.trim() } : {}),
        ...(needsTerms && acceptedTerms ? { acceptedTerms: true as const } : {}),
      });
      setUser(res.data.user);
      onClose();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save changes");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="complete-account-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <h2 id="complete-account-title" className="text-lg font-semibold text-slate-800">
            Just a couple more details
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          We need this to keep you posted about your orders and deliveries.
        </p>

        <form className="mt-5 space-y-5" onSubmit={handleSubmit}>
          {error && (
            <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
              {error}
            </p>
          )}

          {needsPhone && (
            <div className="space-y-2">
              <Label htmlFor="complete-phone">Mobile Number</Label>
              <div className="relative">
                <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
                <Input
                  id="complete-phone"
                  type="tel"
                  inputMode="numeric"
                  maxLength={10}
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="10-digit mobile number"
                  className="h-12 rounded-xl pl-12"
                />
              </div>
            </div>
          )}

          {needsTerms && (
            <label className="flex items-start gap-2.5 text-sm text-slate-600">
              <Checkbox
                checked={acceptedTerms}
                onCheckedChange={(checked) => setAcceptedTerms(Boolean(checked))}
                className="mt-0.5"
              />
              <span>
                I agree to the{" "}
                <button
                  type="button"
                  onClick={() => setPolicyModalOpen(true)}
                  className="font-semibold text-[#214B8F] underline underline-offset-2"
                >
                  Terms &amp; Conditions and Privacy Policy
                </button>
              </span>
            </label>
          )}

          <Button
            type="submit"
            disabled={submitting}
            className="h-12 w-full rounded-xl bg-[#214B8F] text-base hover:bg-[#173A70]"
          >
            {submitting ? "Saving..." : "Continue"}
          </Button>
        </form>
      </div>

      {policyModalOpen && (
        <PolicyModal
          onAgree={() => {
            setAcceptedTerms(true);
            setPolicyModalOpen(false);
          }}
          onClose={() => setPolicyModalOpen(false)}
        />
      )}
    </div>
  );
}
