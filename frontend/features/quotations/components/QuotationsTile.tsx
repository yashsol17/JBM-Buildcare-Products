import Link from "next/link";
import { ArrowRight, FileText } from "lucide-react";

import { Card } from "@/components/ui/card";

/**
 * Sits in the admin dashboard's "Needs Your Attention" grid, matching the
 * other small metric cards' size and layout (see AttentionCards.tsx), as a
 * shortcut to the same Quotations page already linked from the CRM header's
 * pill row — most staff land on the dashboard first, not the CRM page.
 */
export default function QuotationsTile() {
  return (
    <Link
      href="/admin/crm/quotations"
      className="group rounded-xl outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
    >
      <Card className="h-full flex-row items-center rounded-xl border border-ink-200/70 px-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_16px_-10px_rgba(15,23,42,0.2)] [--card-spacing:0.75rem]">
        <span className="inline-flex shrink-0 rounded-lg bg-brand-subtle p-2 text-brand">
          <FileText className="h-4 w-4" />
        </span>

        <div className="min-w-0 flex-1">
          <p className="truncate text-sm font-medium text-ink-700">Quotations</p>
          <p className="truncate text-xs text-ink-400">Create or review a customer quote</p>
        </div>

        <ArrowRight className="h-4 w-4 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
      </Card>
    </Link>
  );
}
