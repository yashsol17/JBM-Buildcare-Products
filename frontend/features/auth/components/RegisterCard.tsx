import Link from "next/link";

import { Card } from "@/components/ui/card";
import BrandLogo from "@/components/ui/brand-logo";
import RegisterForm from "./RegisterForm";

export default function RegisterCard() {
  return (
    <Card className="w-full max-w-lg rounded-3xl border border-slate-200 bg-white p-10 shadow-xl">
      <Link href="/" className="mb-6 inline-flex lg:hidden">
        <BrandLogo size="sm" priority />
      </Link>

      <h1 className="text-4xl font-bold tracking-tight text-[#214B8F]">
        Create Account
      </h1>

      <p className="mt-3 text-lg text-slate-500">
        Sign up to start shopping with us.
      </p>

      <div className="mt-8">
        <RegisterForm />
      </div>
    </Card>
  );
}
