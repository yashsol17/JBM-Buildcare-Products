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
import { api, ApiError } from "@/lib/api";
import {
  forgotPasswordSchema,
  ForgotPasswordFormValues,
} from "../schemas/forgot-password.schema";
import { MessageResponse } from "../types/auth.types";

export default function ForgotPasswordCard() {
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
        err instanceof ApiError ? err.message : "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  if (submitted) {
    return (
      <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
        <h1 className="text-2xl font-bold text-[#214B8F]">Check your email</h1>
        <p className="mt-3 text-slate-500">
          If an account exists for that email, we&apos;ve sent a link to reset
          your password. The link expires in 60 minutes.
        </p>
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-3xl font-bold tracking-tight text-[#214B8F]">
        Forgot Password
      </h1>
      <p className="mt-3 text-lg text-slate-500">
        Enter your email and we&apos;ll send you a reset link.
      </p>

      <form className="mt-8 space-y-6" onSubmit={handleSubmit(onSubmit)}>
        {formError && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {formError}
          </p>
        )}

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              type="email"
              placeholder="Enter your email address"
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
          className="h-12 w-full rounded-xl bg-[#214B8F] text-base hover:bg-[#173A70]"
        >
          <Send className="mr-2 h-5 w-5" />
          {submitting ? "Sending..." : "Send Reset Link"}
        </Button>

        <p className="text-center text-sm text-slate-500">
          Remembered your password?{" "}
          <a href="/login" className="font-semibold text-[#214B8F]">
            Sign in
          </a>
        </p>
      </form>
    </Card>
  );
}
