import AuthLayout from "@/features/auth/components/AuthLayout";
import BrandPanel from "@/features/auth/components/BrandPanel";
import ForgotPasswordCard from "@/features/auth/components/ForgotPasswordCard";

export default function ForgotPasswordPage() {
  return (
    <AuthLayout brandPanel={<BrandPanel />}>
      <ForgotPasswordCard />
    </AuthLayout>
  );
}
