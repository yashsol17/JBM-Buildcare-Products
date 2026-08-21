"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { MailCheck } from "lucide-react";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "../context/AuthContext";
import { ROLE_REDIRECT } from "../constants/auth.constantss";
import { MessageResponse, UserResponse } from "../types/auth.types";
import OTPSection from "./OTPSection";

export default function VerifyEmailCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  const email = searchParams.get("email") ?? "";

  const [error, setError] = useState<string | undefined>();
  const [verifying, setVerifying] = useState(false);

  if (!email) {
    return (
      <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-2xl font-bold text-[#214B8F]">
          Missing email address
        </h1>
        <p className="mt-3 text-slate-500">
          Please{" "}
          <a href="/register" className="font-semibold text-[#214B8F]">
            register
          </a>{" "}
          or{" "}
          <a href="/login" className="font-semibold text-[#214B8F]">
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
      router.push(ROLE_REDIRECT[res.data.user.role]);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Verification failed");
    } finally {
      setVerifying(false);
    }
  };

  const handleResend = async () => {
    try {
      await api.post<MessageResponse>("/auth/resend-otp", { email });
    } catch (err) {
      setError(
        err instanceof ApiError ? err.message : "Could not resend code"
      );
    }
  };

  return (
    <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <div className="flex items-center gap-3">
        <div className="rounded-full bg-[#eff4fb] p-3">
          <MailCheck className="h-6 w-6 text-[#214B8F]" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-[#214B8F]">Verify your email</h1>
        </div>
      </div>

      <p className="mt-4 text-slate-500">
        We sent a 6-digit code to <span className="font-semibold">{email}</span>.
        Enter it below to verify your account.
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
