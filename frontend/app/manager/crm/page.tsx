import Link from "next/link";
import { CheckSquare, UserPlus } from "lucide-react";

import PermissionGate from "@/features/auth/components/PermissionGate";
import BackButton from "@/components/ui/back-button";
import CrmOverviewCards from "@/features/crm/components/CrmOverviewCards";
import CustomerList from "@/features/crm/components/CustomerList";
import AbandonedCartsPanel from "@/features/crm/components/AbandonedCartsPanel";
import ReviewRequestsPanel from "@/features/crm/components/ReviewRequestsPanel";

const crmLinkClass =
  "flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#214B8F] shadow-sm hover:bg-slate-50";

export default function ManagerCrmPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/manager" label="Back to Dashboard" className="mb-4" />
      <PermissionGate permission="MANAGE_CRM" dashboardHref="/manager">
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl font-bold text-[#214B8F]">Customers</h1>
              <p className="mt-1 text-sm text-slate-500">
                Unified customer profiles, abandoned cart recovery and post-purchase
                follow-up.
              </p>
            </div>
            <div className="flex gap-3">
              <Link href="/manager/crm/leads" className={crmLinkClass}>
                <UserPlus className="h-4 w-4" /> Leads
              </Link>
              <Link href="/manager/crm/tasks" className={crmLinkClass}>
                <CheckSquare className="h-4 w-4" /> My Tasks
              </Link>
            </div>
          </div>

          <CrmOverviewCards />
          <CustomerList />
          <AbandonedCartsPanel />
          <ReviewRequestsPanel />
        </div>
      </PermissionGate>
    </main>
  );
}
