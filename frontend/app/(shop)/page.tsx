"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";

import { useT } from "@/features/i18n/context/LanguageContext";

export default function Home() {
  const t = useT();

  return (
    <main className="mx-auto flex max-w-4xl flex-col items-center px-4 py-24 text-center">
      <h1 className="text-[clamp(1.75rem,4vw+1rem,3.5rem)] font-bold text-brand">
        JBM Buildcare Products
      </h1>
      <p className="mt-4 max-w-xl text-lg text-ink-500">
{t("home.blurb")}
      </p>
      <Link
        href="/products"
        className="mt-8 flex items-center gap-1 rounded-xl bg-brand-solid px-6 py-3 font-medium text-white hover:bg-brand-solid-hover"
      >
        {t("home.browse")} <ArrowRight className="h-4 w-4" />
      </Link>
    </main>
  );
}
