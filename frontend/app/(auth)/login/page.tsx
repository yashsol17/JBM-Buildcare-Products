import { Suspense } from "react";

import AuthLayout from "@/features/auth/components/AuthLayout";
import BrandPanel from "@/features/auth/components/BrandPanel";
import LoginCard from "@/features/auth/components/LoginCard";

export default function LoginPage() {
  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <Suspense>
        <LoginCard />
      </Suspense>
    </AuthLayout>
  );
}