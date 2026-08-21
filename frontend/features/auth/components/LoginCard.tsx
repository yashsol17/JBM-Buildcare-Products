import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import LoginForm from "./LoginForm";

export default function LoginCard() {
  return (
    <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
      {/* The brand panel is hidden below lg, so this keeps the logo present
          on mobile where it would otherwise disappear entirely. */}
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-5xl font-bold tracking-tight text-[#214B8F]">
        Welcome
      </h1>

      <p className="mt-3 text-lg text-slate-500">
        Sign in to continue to your account.
      </p>

      <div className="mt-8">
        <LoginForm />
      </div>
    </Card>
  );
}