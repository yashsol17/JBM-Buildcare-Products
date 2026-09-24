import Link from "next/link";
import { CheckSquare, FileText, UserPlus } from "lucide-react";

import BackToDashboard from "@/features/staff/components/BackToDashboard";
import CrmOverviewCards from "@/features/crm/components/CrmOverviewCards";
import CustomerList from "@/features/crm/components/CustomerList";
import AbandonedCartsPanel from "@/features/crm/components/AbandonedCartsPanel";
import ReviewRequestsPanel from "@/features/crm/components/ReviewRequestsPanel";
import RecentReviewsPanel from "@/features/crm/components/RecentReviewsPanel";
import CrmActivityLog from "@/features/crm/components/CrmActivityLog";

const crmLinkClass =
  "flex items-center gap-2 rounded-xl border border-ink-200 bg-surface px-4 py-2.5 text-sm font-medium text-brand shadow-sm hover:bg-ink-50";

export default function AdminCrmPage() {
  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      <BackToDashboard href="/admin" />
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-brand">CRM Monitoring</h1>
            <p className="mt-1 text-sm text-ink-500">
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
            <Link href="/admin/crm/quotations" className={crmLinkClass}>
              <FileText className="h-4 w-4" /> Quotations
            </Link>
          </div>
        </div>

        <CrmOverviewCards />
        <CustomerList base="/admin" />
        <AbandonedCartsPanel />
        <ReviewRequestsPanel />
        <RecentReviewsPanel />
        <CrmActivityLog />
      </div>
    </main>
  );
}
