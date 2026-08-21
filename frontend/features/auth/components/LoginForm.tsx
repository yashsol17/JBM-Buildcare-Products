"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Controller, useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { GoogleLogin } from "@react-oauth/google";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRightToLine,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import { api, ApiError } from "@/lib/api";
import { useAuth } from "../context/AuthContext";
import { loginSchema, LoginFormValues } from "../schemas/login.schema";
import { ROLE_REDIRECT } from "../constants/auth.constantss";
import { UserResponse } from "../types/auth.types";

export default function LoginForm() {
  const router = useRouter();
  const { setUser } = useAuth();

  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    getValues,
    formState: { errors },
  } = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: "", password: "", remember: true },
  });

  const goToDestination = (role: keyof typeof ROLE_REDIRECT) => {
    router.push(ROLE_REDIRECT[role]);
  };

  const onSubmit = async (values: LoginFormValues) => {
    setFormError(null);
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
        router.push(`/verify-email?email=${encodeURIComponent(values.email)}`);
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

      {/* Email */}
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

      {/* Password */}
      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>

        <div className="relative">
          <Lock className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />

          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            placeholder="Enter your password"
            className="h-12 rounded-xl pl-12 pr-12"
            {...register("password")}
          />

          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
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
          <Label htmlFor="remember">Remember me</Label>
        </div>

        <a
          href="/forgot-password"
          className="text-sm font-medium text-[#214B8F] hover:underline"
        >
          Forgot Password?
        </a>

      </div>

      {/* Login Button */}

      <Button
        type="submit"
        disabled={submitting}
        className="h-12 w-full rounded-xl bg-[#214B8F] text-base hover:bg-[#173A70]"
      >
        <ArrowRightToLine className="mr-2 h-5 w-5" />
        {submitting ? "Signing in..." : "Sign In"}
      </Button>

      {/* Divider */}

      <div className="flex items-center gap-4">

        <div className="h-px flex-1 bg-slate-200" />

        <span className="text-sm text-slate-400">
          or
        </span>

        <div className="h-px flex-1 bg-slate-200" />

      </div>

      {/* Google */}

      <div className="flex justify-center">
        <GoogleLogin
          onSuccess={(credentialResponse) =>
            handleGoogleSuccess(credentialResponse.credential)
          }
          onError={() => setFormError("Google sign-in failed")}
          width="384"
        />
      </div>

      {/* Footer */}

      <p className="text-center text-sm text-slate-500">

        Do not have an account?{" "}

        <a
          href="/register"
          className="cursor-pointer font-semibold text-[#214B8F]"
        >
          Create one
        </a>

      </p>

    </form>
  );
}
