import Link from "next/link";
import { CheckSquare, UserPlus } from "lucide-react";

import BackButton from "@/components/ui/back-button";
import CrmOverviewCards from "@/features/crm/components/CrmOverviewCards";
import CustomerList from "@/features/crm/components/CustomerList";
import AbandonedCartsPanel from "@/features/crm/components/AbandonedCartsPanel";
import ReviewRequestsPanel from "@/features/crm/components/ReviewRequestsPanel";
import RecentReviewsPanel from "@/features/crm/components/RecentReviewsPanel";
import CrmActivityLog from "@/features/crm/components/CrmActivityLog";

const crmLinkClass =
  "flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-[#214B8F] shadow-sm hover:bg-slate-50";

export default function AdminCrmPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackButton href="/admin" label="Back to Dashboard" className="mb-4" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#214B8F]">CRM Monitoring</h1>
            <p className="mt-1 text-sm text-slate-500">
              The same customer workspace your Sales Managers use, plus a log of every
              customer-facing action they&apos;ve taken.
            </p>
          </div>
          <div className="flex gap-3">
            <Link href="/admin/crm/leads" className={crmLinkClass}>
              <UserPlus className="h-4 w-4" /> Leads
            </Link>
            <Link href="/admin/crm/tasks" className={crmLinkClass}>
              <CheckSquare className="h-4 w-4" /> Tasks
            </Link>
          </div>
        </div>

        <CrmOverviewCards />
        <CustomerList />
        <AbandonedCartsPanel />
        <ReviewRequestsPanel />
        <RecentReviewsPanel />
        <CrmActivityLog />
      </div>
    </main>
  );
}
