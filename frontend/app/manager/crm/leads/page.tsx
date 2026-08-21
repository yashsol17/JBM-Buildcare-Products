import PermissionGate from "@/features/auth/components/PermissionGate";
import BackButton from "@/components/ui/back-button";
import LeadsWorkspace from "@/features/leads/components/LeadsWorkspace";

export default function ManagerLeadsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/manager/crm" label="Back to CRM" className="mb-4" />
      <PermissionGate permission="MANAGE_CRM" dashboardHref="/manager">
        <div className="space-y-6">
          <div>
            <h1 className="text-2xl font-bold text-[#214B8F]">Leads</h1>
            <p className="mt-1 text-sm text-slate-500">
              Track inquiries from first contact through to a converted customer.
            </p>
          </div>

          <LeadsWorkspace />
        </div>
      </PermissionGate>
    </main>
  );
}
