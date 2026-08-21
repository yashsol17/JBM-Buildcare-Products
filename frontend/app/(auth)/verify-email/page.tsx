import { Suspense } from "react";

import AuthLayout from "@/features/auth/components/AuthLayout";
import BrandPanel from "@/features/auth/components/BrandPanel";
import VerifyEmailCard from "@/features/auth/components/VerifyEmailCard";

export default function VerifyEmailPage() {
  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <Suspense>
        <VerifyEmailCard />
      </Suspense>
    </AuthLayout>
  );
}
