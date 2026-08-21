import BackButton from "@/components/ui/back-button";
import LeadsWorkspace from "@/features/leads/components/LeadsWorkspace";

export default function AdminLeadsPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/admin/crm" label="Back to CRM" className="mb-4" />
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-[#214B8F]">Leads</h1>
          <p className="mt-1 text-sm text-slate-500">
            The same lead pipeline your Sales Managers work from, across every source.
          </p>
        </div>

        <LeadsWorkspace />
      </div>
    </main>
  );
}
