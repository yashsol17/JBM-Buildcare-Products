import { Suspense } from "react";

import BackButton from "@/components/ui/back-button";
import { SpinnerBlock } from "@/components/ui/spinner";
import CustomerProfilePage from "@/features/customers/components/CustomerProfilePage";

export default function AdminCustomerProfilePage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/admin/crm" label="Back to CRM" className="mb-4" />
      <Suspense fallback={<SpinnerBlock />}>
        <CustomerProfilePage base="/admin" />
      </Suspense>
    </main>
  );
}
