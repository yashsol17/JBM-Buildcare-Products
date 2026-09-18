"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Mail, Send } from "lucide-react";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { useT } from "@/features/i18n/context/LanguageContext";
import { api, ApiError } from "@/lib/api";
import {
  forgotPasswordSchema,
  ForgotPasswordFormValues,
} from "../schemas/forgot-password.schema";
import { MessageResponse } from "../types/auth.types";

export default function ForgotPasswordCard() {
  const t = useT();
  const [submitted, setSubmitted] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ForgotPasswordFormValues>({
    resolver: zodResolver(forgotPasswordSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (values: ForgotPasswordFormValues) => {
    setFormError(null);
    setSubmitting(true);

    try {
      await api.post<MessageResponse>("/auth/forgot-password", values);
      setSubmitted(true);
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : t("common.somethingWrong")
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        <h1 className="text-2xl font-bold text-brand">Check your email</h1>
        <p className="mt-3 text-ink-500">
          {t("auth.resetLinkSent")}
          your password. The link expires in 60 minutes.
        </p>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-brand">
        {t("auth.forgotPasswordTitle")}
      </h1>
      <p className="mt-3 text-lg text-ink-500">
        {t("auth.forgotPasswordSub")}
      </p>

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {formError && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">{t("auth.email")}</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <Input
              id="email"
              type="email"
              placeholder={t("auth.emailPlaceholder")}
              className="h-12 rounded-xl pl-12"
              {...register("email")}
            />
          </div>
          {errors.email && (
            <p className="text-sm text-destructive">{errors.email.message}</p>
          )}
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="h-12 w-full rounded-xl bg-brand-solid text-base hover:bg-brand-solid-hover"
        >
          <Send className="mr-2 h-5 w-5" />
          {submitting ? t("contact.sending") : t("auth.sendResetLink")}
        </Button>

        <p className="text-center text-sm text-ink-500">
          {t("auth.rememberedPassword")}{" "}
          <a href="/login" className="font-semibold text-brand">
            {t("nav.signIn")}
          </a>
        </p>
      </form>
    </Card>
  );
}
