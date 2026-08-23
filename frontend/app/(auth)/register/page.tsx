import { Suspense } from "react";

import AuthLayout from "@/features/auth/components/AuthLayout";
import BrandPanel from "@/features/auth/components/BrandPanel";
import RegisterCard from "@/features/auth/components/RegisterCard";

export default function RegisterPage() {
  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <Suspense>
        <RegisterCard />
      </Suspense>
    </AuthLayout>
  );
}
