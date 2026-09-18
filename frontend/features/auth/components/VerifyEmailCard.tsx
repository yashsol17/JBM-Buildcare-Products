"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import { api, ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import { useAuth } from "../context/AuthContext";
import { resolveNext } from "../utils/nextParam";
import { MessageResponse, UserResponse } from "../types/auth.types";
import OTPSection from "./OTPSection";

export default function VerifyEmailCard() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const email = searchParams.get("email") ?? "";
  const next = searchParams.get("next");

  const [error, setError] = useState<string | undefined>();
  const [verifying, setVerifying] = useState(false);

  if (!email) {
    return (
      <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        <h1 className="text-2xl font-bold text-brand">
          {t("auth.missingEmail")}
        </h1>
        <p className="mt-3 text-ink-500">
          Please{" "}
          <a href="/register" className="font-semibold text-brand">
            register
          </a>{" "}
          or{" "}
          <a href="/login" className="font-semibold text-brand">
            sign in
          </a>{" "}
          again.
        </p>
      </Card>
    );
  }

  const handleComplete = async (code: string) => {
    setError(undefined);
    setVerifying(true);

    try {
      const res = await api.post<UserResponse>("/auth/verify-email", {
        email,
        code,
      });

      setUser(res.data.user);
      router.push(resolveNext(next, res.data.user.role));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("auth.verifyFailed"));
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    try {
      await api.post<MessageResponse>("/auth/resend-otp", { email });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : t("auth.resendFailed")
      );
    }
  };

  return (
    <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <div className="flex items-center gap-3">
        <div className="rounded-full bg-brand-subtle p-3">
          <MailCheck className="h-6 w-6 text-brand" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-brand">{t("auth.verifyEmail")}</h1>
        </div>
      </div>

      <p className="mt-4 text-ink-500">
        {t("auth.otpSentTo")} <span className="font-semibold">{email}</span>.{" "}
        {t("auth.otpEnterBelow")}
      </p>

      <div className="mt-8">
        <OTPSection
          onComplete={handleComplete}
          onResend={handleResend}
          disabled={verifying}
          errorMessage={error}
        />
      </div>
    </Card>
  );
}
