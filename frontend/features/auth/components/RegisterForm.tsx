"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GoogleLogin } from "@react-oauth/google";
import { Mail, Lock, User, Eye, EyeOff, UserPlus, Phone, Store, ArrowRight, LogIn } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "../context/AuthContext";
import { registerSchema, RegisterFormValues } from "../schemas/register.schema";
import { resolveNext, withNext } from "../utils/nextParam";
import { useT } from "@/features/i18n/context/LanguageContext";
import { MessageResponse, UserResponse } from "../types/auth.types";
import PolicyModal from "./PolicyModal";

export default function RegisterForm() {
  const t = useT();
  const router = useRouter();
  const searchParams = useSearchParams();
  // Preserved so a guest who signs up lands back where they started.
  const next = searchParams.get("next");
  const { setUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [browsingAsGuest, setBrowsingAsGuest] = useState(false);
  // Kept outside react-hook-form, like AddressForm's own checkboxes — the
  // Checkbox primitive isn't a native input `register()` can spread onto,
  // and RHF's `watch()` disables React Compiler's memoization for this form.
  const [acceptedTerms, setAcceptedTerms] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      firstName: "",
      lastName: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    },
  });

  /**
   * Ends any session still held by the browser before opening the catalogue —
   * otherwise "as a guest" would quietly carry the previous user through.
   */
  const browseAsGuest = async () => {
    setBrowsingAsGuest(true);
    try {
      await api.post("/auth/logout");
    } catch {
      // Already signed out, or the call failed — clear the client regardless.
    } finally {
      setUser(null);
      router.push("/products");
    }
  };

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);

    if (!acceptedTerms) {
      setFormError(t("auth.mustAcceptTerms"));
      return;
    }

    setSubmitting(true);

    try {
      await api.post<MessageResponse>("/auth/register", {
        firstName: values.firstName,
        lastName: values.lastName,
        email: values.email,
        phone: values.phone,
        password: values.password,
        acceptedTerms: true,
      });

      router.push(
        withNext(`/verify-email?email=${encodeURIComponent(values.email)}`, next)
      );
    } catch (err) {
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
      router.push(resolveNext(next, res.data.user.role));
    } catch (err) {
      setFormError(
        err instanceof ApiError ? err.message : "Google sign-in failed"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="space-y-5" onSubmit={handleSubmit(onSubmit)}>

      {formError && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {formError}
        </p>
      )}

      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label htmlFor="firstName">{t("auth.firstName")}</Label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
            <Input
              id="firstName"
              placeholder={t("auth.firstNamePlaceholder")}
              className="h-12 rounded-xl pl-12"
              {...register("firstName")}
            />
          </div>
          {errors.firstName && (
            <p className="text-sm text-destructive">
              {errors.firstName.message}
            </p>
          )}
        </div>

        <div className="space-y-2">
          <Label htmlFor="lastName">{t("auth.lastName")}</Label>
          <Input
            id="lastName"
            placeholder={t("auth.lastNamePlaceholder")}
            className="h-12 rounded-xl"
            {...register("lastName")}
          />
          {errors.lastName && (
            <p className="text-sm text-destructive">
              {errors.lastName.message}
            </p>
          )}
        </div>
      </div>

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

      <div className="space-y-2">
        <Label htmlFor="phone">{t("auth.phone")}</Label>
        <div className="relative">
          <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-ink-400" />
          <Input
            id="phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder={t("auth.phonePlaceholder")}
            className="h-12 rounded-xl pl-12"
            {...register("phone")}
          />
        </div>
        {errors.phone && (
          <p className="text-sm text-destructive">{errors.phone.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">{t("auth.password")}</Label>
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
          <p className="text-sm text-destructive">{errors.password.message}</p>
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

      <label className="flex items-start gap-2.5 text-sm text-ink-600">
        <Checkbox
          checked={acceptedTerms}
          onCheckedChange={(checked) => setAcceptedTerms(Boolean(checked))}
          className="mt-0.5"
        />
        <span>
          {t("auth.iAgreeTo")}{" "}
          <button
            type="button"
            onClick={() => setPolicyModalOpen(true)}
            className="font-semibold text-brand underline underline-offset-2"
          >
            {t("auth.termsAndPrivacy")}
          </button>
        </span>
      </label>

      <Button
        type="submit"
        disabled={submitting}
        className="h-12 w-full rounded-xl bg-brand-solid text-base hover:bg-brand-solid-hover"
      >
        <UserPlus className="mr-2 h-5 w-5" />
        {submitting ? t("auth.creatingAccount") : t("auth.signUp")}
      </Button>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-ink-200" />
        <span className="text-sm text-ink-400">{t("auth.or")}</span>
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

      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={(credentialResponse) =>
            handleGoogleSuccess(credentialResponse.credential)
          }
          onError={() => setFormError(t("auth.googleFailed"))}
          width="384"
        />
      </div>

      {/* Mirrors the sign-in page's block so the two pages feel like a pair. */}
      <div className="rounded-xl border border-brand/20 bg-brand-solid/[0.03] p-4 text-center">
        <p className="text-sm font-semibold text-ink-800">
          {t("auth.haveAccount")}
        </p>
        <Link href={withNext("/login", next)} className="mt-3 block">
          <Button
            type="button"
            variant="outline"
            className="h-11 w-full rounded-xl border-brand/40 font-semibold text-brand hover:bg-brand-solid/10"
          >
            <LogIn className="mr-1.5 h-4 w-4" /> {t("auth.signIn")}
          </Button>
        </Link>
      </div>

      {policyModalOpen && (
        <PolicyModal
          onAgree={() => {
            setAcceptedTerms(true);
            setPolicyModalOpen(false);
          }}
          onClose={() => setPolicyModalOpen(false)}
        />
      )}
    </form>
  );
}
