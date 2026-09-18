"use client";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import RegisterForm from "./RegisterForm";
import { useT } from "@/features/i18n/context/LanguageContext";

export default function RegisterCard() {
  const t = useT();
  return (
    <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-4xl font-bold tracking-tight text-brand">
        {t("auth.createAccount")}
      </h1>

      <p className="mt-3 text-lg text-ink-500">
        {t("auth.createAccountSub")}
      </p>

      <div className="mt-8">
        <RegisterForm />
      </div>
    </Card>
  );
}
