"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import GoogleSignInButton from "./GoogleSignInButton";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRightToLine,
  ArrowRight,
  Store,
  UserPlus,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "../context/AuthContext";
import { loginSchema, LoginFormValues } from "../schemas/login.schema";
import { ROLE_REDIRECT } from "../constants/auth.constantss";
import { resolveNext, withNext } from "../utils/nextParam";
import { useT } from "@/features/i18n/context/LanguageContext";
import { UserResponse } from "../types/auth.types";

export default function LoginForm() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { setUser } = useAuth();

  // Set by every page that requires an account, so signing in returns the
  // visitor to what they were actually trying to do.
  const next = searchParams.get("next");

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [browsingAsGuest, setBrowsingAsGuest] = useState(false);
  // The email that turned out to be a Google-created account with no password.
  const [googleOnlyEmail, setGoogleOnlyEmail] = useState<string | null>(null);
  const [sendingSetLink, setSendingSetLink] = useState(false);
  const [setLinkSent, setSetLinkSent] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const goToDestination = (role: keyof typeof ROLE_REDIRECT) => {
    router.push(resolveNext(next, role));
  };

  /**
   * "As a guest" has to mean it. A stale session left in the browser would
   * otherwise carry straight through to the catalogue, so the visitor lands
   * signed in as whoever used this browser last — confusing at best, and on a
   * shared machine it hands them someone else's account. Ending the session
   * first is the only way the label is honest.
   */
  const browseAsGuest = async () => {
    setBrowsingAsGuest(true);
    try {
      await api.post("/auth/logout");
    } catch {
      // Already signed out, or the call failed — either way we still want the
      // client cleared and the visitor sent to the catalogue.
    } finally {
      setUser(null);
      router.push("/products");
    }
  };

  // A Google-created account has no password, but it is still the customer's
  // one account for that email — the normal password-reset link is how they
  // add a password to it, after which both ways of signing in work.
  const sendSetPasswordLink = async () => {
    if (!googleOnlyEmail) return;

    setSendingSetLink(true);
    try {
      await api.post("/auth/forgot-password", { email: googleOnlyEmail });
      setSetLinkSent(true);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setSendingSetLink(false);
    }
  };

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
    setGoogleOnlyEmail(null);
    setSetLinkSent(false);
    setSubmitting(true);

    try {
      const res = await api.post<UserResponse>("/auth/login", {
        email: values.email,
        password: values.password,
      });

      setUser(res.data.user);
      goToDestination(res.data.user.role);
    } catch (err) {
      if (err instanceof ApiError && err.code === "EMAIL_NOT_VERIFIED") {
        router.push(
          withNext(
            `/verify-email?email=${encodeURIComponent(values.email)}`,
            next
          )
        );
        return;
      }

      if (err instanceof ApiError && err.code === "GOOGLE_ONLY") {
        setGoogleOnlyEmail(values.email);
        return;
      }

      setFormError(
        err instanceof ApiError ? err.message : "Something went wrong"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSuccess = async (credential?: string) => {
    if (!credential) return;

    setFormError(null);
    setSubmitting(true);

    try {
      const res = await api.post<UserResponse>("/auth/google", {
        idToken: credential,
      });

      setUser(res.data.user);
      goToDestination(res.data.user.role);
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Google sign-in failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-6" onSubmit={handleSubmit(onSubmit)}>

      {formError && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {formError}
        </p>
      )}

      {googleOnlyEmail && (
        <div className="rounded-xl border border-brand/25 bg-brand-solid/[0.05] p-4 text-sm">
          <p className="font-semibold text-ink-800">{t("auth.googleOnlyTitle")}</p>
          <p className="mt-1 text-ink-600">{t("auth.googleOnlyBody")}</p>

          {setLinkSent ? (
            <p className="mt-3 rounded-lg bg-green-50 px-3 py-2 text-green-700">
              {t("auth.googleOnlyLinkSent", { email: googleOnlyEmail })}
            </p>
          ) : (
            <Button
              type="button"
              variant="outline"
              disabled={sendingSetLink}
              onClick={sendSetPasswordLink}
              className="mt-3 h-10 w-full rounded-xl border-brand/40 font-semibold text-brand hover:bg-brand-solid/10"
            >
              {sendingSetLink
                ? t("auth.googleOnlySending")
                : t("auth.googleOnlySetPassword")}
            </Button>
          )}
        </div>
      )}

      {/* Email */}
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

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="password">{t("auth.password")}</Label>

        <div className="relative">
          <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />

          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder={t("auth.passwordPlaceholder")}
            className="h-12 rounded-xl pl-12 pr-12"
            {...register("password")}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-ink-400"
          >
            {showPassword ? (
              <EyeOff size={20} />
            ) : (
              <Eye size={20} />
            )}
          </button>
        </div>
        {errors.password && (
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      {/* Remember + Forgot */}
      <div className="flex items-center justify-between">

        <div className="flex items-center space-x-2">
          <Controller
            name="remember"
            control={control}
            render={({ field }) => (
              <Checkbox
                id="remember"
                checked={field.value}
                onCheckedChange={field.onChange}
              />
            )}
          />
          <Label htmlFor="remember">{t("auth.rememberMe")}</Label>
        </div>

        <a
          href="/forgot-password"
          className="text-sm font-medium text-brand hover:underline"
        >
          {t("auth.forgotPassword")}
        </a>

      </div>

      {/* Login Button */}

      <Button
        type="submit"
        disabled={submitting}
        className="h-12 w-full rounded-xl bg-brand-solid text-base hover:bg-brand-solid-hover"
      >
        <ArrowRightToLine className="mr-2 h-5 w-5" />
        {submitting ? t("auth.signingIn") : t("auth.signIn")}
      </Button>

      {/* Divider */}

      <div className="flex items-center gap-4">

        <div className="h-px flex-1 bg-ink-200" />

        <span className="text-sm text-ink-400">
          {t("auth.or")}
        </span>

        <div className="h-px flex-1 bg-ink-200" />

      </div>

      {/* Below the divider: the "or" introduces it as the alternative to
          signing in at all, for anyone who just wants to look around. */}
      <button
        type="button"
        onClick={browseAsGuest}
        disabled={browsingAsGuest}
        className="flex w-full items-center justify-between gap-3 rounded-xl border border-ink-200 bg-ink-50 px-4 py-3 text-left transition-colors hover:border-brand/40 hover:bg-brand-solid/[0.04] disabled:opacity-60"
      >
        <span className="flex items-center gap-3">
          <span className="inline-flex shrink-0 rounded-lg bg-brand-solid/[0.08] p-2 text-brand">
            <Store className="h-4 w-4" />
          </span>
          <span>
            <span className="block text-sm font-semibold text-ink-800">
              {browsingAsGuest ? t("auth.openingCatalogue") : t("auth.browseAsGuest")}
            </span>
            <span className="block text-xs text-ink-500">
              {t("auth.browseAsGuestHint")}
            </span>
          </span>
        </span>
        <ArrowRight className="h-4 w-4 shrink-0 text-ink-400" />
      </button>

      {/* Google */}

      <GoogleSignInButton
        onSuccess={handleGoogleSuccess}
        onError={() => setFormError(t("auth.googleFailed"))}
      />

      {/* Footer */}

      {/* A plain sentence of muted text read as fine print and got skipped.
          Given as a bordered block with its own button, signing up is visibly
          an option — while the solid blue Sign In above stays the primary. */}
      <div className="rounded-xl border border-brand/20 bg-brand-solid/[0.03] p-4 text-center">
        <p className="text-sm font-semibold text-ink-800">
          {t("auth.noAccount")}
        </p>
        <p className="mt-0.5 text-xs text-ink-500">
          {t("auth.createOneHint")}
        </p>
        <Link href={withNext("/register", next)} className="mt-3 block">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl border-brand/40 font-semibold text-brand hover:bg-brand-solid/10"
          >
            <UserPlus className="mr-1.5 h-4 w-4" /> {t("auth.signUp")}
          </Button>
        </Link>
      </div>

    </form>
  );
}
