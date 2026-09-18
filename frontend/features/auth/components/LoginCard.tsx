"use client";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import LoginForm from "./LoginForm";
import { useT } from "@/features/i18n/context/LanguageContext";

export default function LoginCard() {
  const t = useT();
  return (
    <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
      {/* The brand panel is hidden below lg, so this keeps the logo present
          on mobile where it would otherwise disappear entirely. */}
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-5xl font-bold tracking-tight text-brand">
        {t("auth.welcome")}
      </h1>

      <p className="mt-3 text-lg text-ink-500">
        {t("auth.welcomeSub")}
      </p>

      <div className="mt-8">
        <LoginForm />
      </div>
    </Card>
  );
}