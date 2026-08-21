import { Suspense } from "react";

import AuthLayout from "@/features/auth/components/AuthLayout";
import BrandPanel from "@/features/auth/components/BrandPanel";
import ResetPasswordCard from "@/features/auth/components/ResetPasswordCard";

export default function ResetPasswordPage() {
  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <Suspense>
        <ResetPasswordCard />
      </Suspense>
    </AuthLayout>
  );
}
