"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Lock, Eye, EyeOff, KeyRound } from "lucide-react";

import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/features/i18n/context/LanguageContext";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import {
  resetPasswordSchema,
  ResetPasswordFormValues,
} from "../schemas/reset-password.schema";
import { MessageResponse } from "../types/auth.types";

export default function ResetPasswordCard() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";
  // Set by the emailed link for an account that has never had a password (it
  // was created with Google): only changes the wording, "set" instead of
  // "reset". The server decides what actually happens.
  const isSet = searchParams.get("mode") === "set";

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ResetPasswordFormValues>({
    resolver: zodResolver(resetPasswordSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  if (!token) {
    return (
      <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
        <h1 className="text-2xl font-bold text-brand">Invalid link</h1>
        <p className="mt-3 text-ink-500">
          This reset link is missing or invalid. Please request a new one from{" "}
          <a href="/forgot-password" className="font-semibold text-brand">
            forgot password
          </a>
          .
        </p>
      </Card>
    );
  }

  const onSubmit = async (values: ResetPasswordFormValues) => {
    setFormError(null);
    setSubmitting(true);

    try {
      await api.post<MessageResponse>("/auth/reset-password", {
        token,
        password: values.password,
      });

      router.push("/login");
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : t("common.somethingWrong")
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-lg rounded-3xl border border-ink-200/40 bg-surface/40 p-10 shadow-[0_8px_32px_-12px_rgba(15,23,42,0.35)] backdrop-blur-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-brand">
        {isSet ? t("auth.setPasswordTitle") : t("auth.resetPasswordTitle")}
      </h1>
      <p className="mt-3 text-lg text-ink-500">
        {isSet ? t("auth.setPasswordSub") : t("auth.resetPasswordSub")}
      </p>

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {formError && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="password">{t("auth.newPassword")}</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder={t("auth.passwordMin")}
              className="h-12 rounded-xl pl-12 pr-12"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400"
            >
              {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
            </button>
          </div>
          {errors.password && (
            <p className="text-sm text-destructive">
              {errors.password.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="confirmPassword">{t("auth.confirmPassword")}</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder={t("auth.confirmPasswordPlaceholder")}
              className="h-12 rounded-xl pl-12"
              {...register("confirmPassword")}
            />
          </div>
          {errors.confirmPassword && (
            <p className="text-sm text-destructive">
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        <Button
          type="submit"
          disabled={submitting}
          className="h-12 w-full rounded-xl bg-brand-solid text-base hover:bg-brand-solid-hover"
        >
          <KeyRound className="mr-2 h-5 w-5" />
          {submitting
            ? isSet
              ? t("auth.settingPassword")
              : t("auth.resetting")
            : isSet
              ? t("auth.setPasswordTitle")
              : t("auth.resetPasswordTitle")}
        </Button>
      </form>
    </Card>
  );
}
