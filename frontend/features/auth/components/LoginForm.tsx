"use client";

import { useState } from "react";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowRightToLine,
  Smartphone,
} from "lucide-react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";

export default function LoginForm() {
  const [showPassword, setShowPassword] = useState(false);

  return (
    <div className="space-y-6">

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
          />
        </div>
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
      </div>

      {/* Remember + Forgot */}
      <div className="flex items-center justify-between">

        <div className="flex items-center space-x-2">
          <Checkbox id="remember" />
          <Label htmlFor="remember">Remember me</Label>
        </div>

        <button
          className="text-sm font-medium text-[#214B8F] hover:underline"
        >
          Forgot Password?
        </button>

      </div>

      {/* Login Button */}

      <Button
        className="h-12 w-full rounded-xl bg-[#214B8F] text-base hover:bg-[#173A70]"
      >
        <ArrowRightToLine className="mr-2 h-5 w-5" />
        Sign In
      </Button>

      {/* Divider */}

      <div className="flex items-center gap-4">

        <div className="h-px flex-1 bg-slate-200" />

        <span className="text-sm text-slate-400">
          or
        </span>

        <div className="h-px flex-1 bg-slate-200" />

      </div>

      {/* OTP */}

      <button
        className="flex w-full items-center justify-between rounded-xl border border-slate-200 px-5 py-4 hover:bg-slate-50"
      >

        <div className="flex items-center gap-3">

          <Smartphone className="h-5 w-5 text-slate-500" />

          <span className="font-medium">
            Login with OTP
          </span>

        </div>

        <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm text-slate-500">
          Coming Soon
        </span>

      </button>

      {/* Footer */}

      <p className="text-center text-sm text-slate-500">

        Do not have an account?{" "}

        <span className="cursor-pointer font-semibold text-[#214B8F]">
          Contact your administrator
        </span>

      </p>

    </div>
  );
}