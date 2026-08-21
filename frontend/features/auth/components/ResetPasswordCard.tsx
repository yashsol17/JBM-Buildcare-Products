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
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import {
  resetPasswordSchema,
  ResetPasswordFormValues,
} from "../schemas/reset-password.schema";
import { MessageResponse } from "../types/auth.types";

export default function ResetPasswordCard() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token") ?? "";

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
      <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-2xl font-bold text-[#214B8F]">Invalid link</h1>
        <p className="mt-3 text-slate-500">
          This reset link is missing or invalid. Please request a new one from{" "}
          <a href="/forgot-password" className="font-semibold text-[#214B8F]">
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
        err instanceof ApiError ? err.message : "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-[#214B8F]">
        Reset Password
      </h1>
      <p className="mt-3 text-lg text-slate-500">
        Choose a new password for your account.
      </p>

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {formError && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="password">New Password</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              placeholder="At least 8 characters"
              className="h-12 rounded-xl pl-12 pr-12"
              {...register("password")}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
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
          <Label htmlFor="confirmPassword">Confirm New Password</Label>
          <div className="relative">
            <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              id="confirmPassword"
              type={showPassword ? "text" : "password"}
              placeholder="Re-enter your new password"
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
          className="h-12 w-full rounded-xl bg-[#214B8F] text-base hover:bg-[#173A70]"
        >
          <KeyRound className="mr-2 h-5 w-5" />
          {submitting ? "Resetting..." : "Reset Password"}
        </Button>
      </form>
    </Card>
  );
}
