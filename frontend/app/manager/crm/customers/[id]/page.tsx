import { Suspense } from "react";

import PermissionGate from "@/features/auth/components/PermissionGate";
import BackButton from "@/components/ui/back-button";
import { SpinnerBlock } from "@/components/ui/spinner";
import CustomerProfilePage from "@/features/customers/components/CustomerProfilePage";

export default function ManagerCustomerProfilePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/manager/crm" label="Back to CRM" className="mb-4" />
      <PermissionGate permission="MANAGE_CRM" dashboardHref="/manager">
        <Suspense fallback={<SpinnerBlock />}>
          <CustomerProfilePage base="/manager" />
        </Suspense>
      </PermissionGate>
    </main>
  );
}
