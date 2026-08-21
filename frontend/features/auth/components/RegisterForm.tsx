"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GoogleLogin } from "@react-oauth/google";
import { Mail, Lock, User, Eye, EyeOff, UserPlus, Phone } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "../context/AuthContext";
import { registerSchema, RegisterFormValues } from "../schemas/register.schema";
import { ROLE_REDIRECT } from "../constants/auth.constantss";
import { MessageResponse, UserResponse } from "../types/auth.types";
import PolicyModal from "./PolicyModal";

export default function RegisterForm() {
  const router = useRouter();
  const { setUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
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

  const onSubmit = async (values: RegisterFormValues) => {
    setFormError(null);

    if (!acceptedTerms) {
      setFormError("You must accept the Terms & Conditions and Privacy Policy");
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

      router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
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
      router.push(ROLE_REDIRECT[res.data.user.role]);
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
          <Label htmlFor="firstName">First Name</Label>
          <div className="relative">
            <User className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              id="firstName"
              placeholder="John"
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
          <Label htmlFor="lastName">Last Name</Label>
          <Input
            id="lastName"
            placeholder="Doe"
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

      <div className="space-y-2">
        <Label htmlFor="phone">Mobile Number</Label>
        <div className="relative">
          <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <Input
            id="phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            placeholder="10-digit mobile number"
            className="h-12 rounded-xl pl-12"
            {...register("phone")}
          />
        </div>
        {errors.phone && (
          <p className="text-sm text-destructive">{errors.phone.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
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
          <p className="text-sm text-destructive">{errors.password.message}</p>
        )}
      </div>

      <div className="space-y-2">
        <Label htmlFor="confirmPassword">Confirm Password</Label>
        <div className="relative">
          <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <Input
            id="confirmPassword"
            type={showPassword ? "text" : "password"}
            placeholder="Re-enter your password"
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

      <label className="flex items-start gap-2.5 text-sm text-slate-600">
        <Checkbox
          checked={acceptedTerms}
          onCheckedChange={(checked) => setAcceptedTerms(Boolean(checked))}
          className="mt-0.5"
        />
        <span>
          I agree to the{" "}
          <button
            type="button"
            onClick={() => setPolicyModalOpen(true)}
            className="font-semibold text-[#214B8F] underline underline-offset-2"
          >
            Terms &amp; Conditions and Privacy Policy
          </button>
        </span>
      </label>

      <Button
        type="submit"
        disabled={submitting}
        className="h-12 w-full rounded-xl bg-[#214B8F] text-base hover:bg-[#173A70]"
      >
        <UserPlus className="mr-2 h-5 w-5" />
        {submitting ? "Creating account..." : "Create Account"}
      </Button>

      <div className="flex items-center gap-4">
        <div className="h-px flex-1 bg-slate-200" />
        <span className="text-sm text-slate-400">or</span>
        <div className="h-px flex-1 bg-slate-200" />
      </div>

      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={(credentialResponse) =>
            handleGoogleSuccess(credentialResponse.credential)
          }
          onError={() => setFormError("Google sign-in failed")}
          width="384"
        />
      </div>

      <p className="text-center text-sm text-slate-500">
        Already have an account?{" "}
        <a href="/login" className="cursor-pointer font-semibold text-[#214B8F]">
          Sign in
        </a>
      </p>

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
