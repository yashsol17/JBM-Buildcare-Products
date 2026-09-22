import PermissionGate from "@/features/auth/components/PermissionGate";
import BackButton from "@/components/ui/back-button";
import QuotationsWorkspace from "@/features/quotations/components/QuotationsWorkspace";

export default function ManagerQuotationsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/manager/crm" label="Back to CRM" className="mb-4" />
      <PermissionGate permission="MANAGE_CRM" dashboardHref="/manager">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-brand">Quotations</h1>
            <p className="mt-1 text-sm text-ink-500">
              Build a priced quotation for a customer or lead, send it, and convert an accepted
              one into an order.
            </p>
          </div>

          <QuotationsWorkspace />
        </div>
      </PermissionGate>
    </main>
  );
}
