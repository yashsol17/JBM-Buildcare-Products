"use client";

import Link from "next/link";
import {
  Boxes,
  CheckSquare,
  ChevronRight,
  ClipboardList,
  FileText,
  Lock,
  ShoppingBag,
  UserPlus,
  UserCog,
  type LucideIcon,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { useAuth } from "@/features/auth/context/AuthContext";
import { userCan } from "@/features/auth/hooks/useCan";
import LogoutButton from "@/features/auth/components/LogoutButton";
import BrandLogo from "@/components/ui/brand-logo";
import SummaryCards from "@/features/reports/components/SummaryCards";
import AttentionCards from "@/features/dashboard/components/AttentionCards";

interface WorkspaceLink {
  href: string;
  label: string;
  /** Says what the section is for, so the tile isn't just a bare noun. */
  description: string;
  icon: LucideIcon;
}

const greeting = () => {
  const hour = new Date().getHours();
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
};

export default function ManagerDashboardPage() {
  const { user } = useAuth();

  const canProducts = userCan(user, "MANAGE_PRODUCTS");
  const canInventory = userCan(user, "MANAGE_INVENTORY");
  const canOrders = userCan(user, "MANAGE_ORDERS");
  const canCrm = userCan(user, "MANAGE_CRM");
  const canReports = userCan(user, "VIEW_REPORTS");
  const hasAnyAccess =
    canProducts || canInventory || canOrders || canCrm || canReports;

  const links: WorkspaceLink[] = [
    ...(canProducts
      ? [
          {
            href: "/manager/products",
            label: "Products",
            description: "Add products, edit details and pricing",
            icon: Boxes,
          },
        ]
      : []),
    ...(canInventory
      ? [
          {
            href: "/manager/inventory",
            label: "Inventory",
            description: "Stock levels, batches and QR labels",
            icon: ClipboardList,
          },
        ]
      : []),
    ...(canOrders
      ? [
          {
            href: "/manager/orders",
            label: "Orders",
            description: "Track, update and fulfil customer orders",
            icon: ShoppingBag,
          },
          {
            href: "/manager/quotes",
            label: "Bulk Quotes",
            description: "Respond to bulk pricing requests",
            icon: FileText,
          },
        ]
      : []),
    ...(canCrm
      ? [
          {
            href: "/manager/crm",
            label: "Customers",
            description: "Customer history and activity",
            icon: UserCog,
          },
          {
            href: "/manager/crm/leads",
            label: "Leads",
            description: "Follow up and convert new enquiries",
            icon: UserPlus,
          },
          {
            href: "/manager/crm/tasks",
            label: "My Tasks",
            description: "Your follow-ups and reminders",
            icon: CheckSquare,
          },
        ]
      : []),
  ];

  return (
    <main className="mx-auto max-w-6xl px-4 py-10">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <BrandLogo size="lg" markOnly priority />
          <div>
            <h1 className="text-[clamp(1.5rem,2vw+1rem,2rem)] font-bold text-[#214B8F]">
              {greeting()}, {user?.firstName}
            </h1>
            <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span className="rounded-full bg-[#214B8F]/[0.08] px-2 py-0.5 text-xs font-semibold text-[#214B8F]">
                {user?.role}
              </span>
              <span>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                  year: "numeric",
                })}
              </span>
            </div>
          </div>
        </div>
        <LogoutButton />
      </div>

      {!hasAnyAccess && (
        <Card className="mt-8 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-5">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
          <div>
            <p className="font-medium text-orange-800">No permissions assigned</p>
            <p className="text-sm text-orange-700">
              Your account doesn&apos;t currently have access to any sections. Ask
              an Admin to grant permissions from the Staff page.
            </p>
          </div>
        </Card>
      )}

      {/* What actually needs doing, before the navigation to go do it. */}
      <div className="mt-8">
        <AttentionCards base="/manager" />
      </div>

      {links.length > 0 && (
        <section aria-labelledby="workspace-heading" className="mt-10">
          <h2
            id="workspace-heading"
            className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500"
          >
            Your workspace
          </h2>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="group rounded-2xl outline-none focus-visible:ring-3 focus-visible:ring-[#214B8F]/40"
              >
                <Card className="flex h-full items-start gap-4 rounded-2xl border border-slate-200 p-5 transition-shadow group-hover:shadow-md">
                  <span className="inline-flex shrink-0 rounded-xl bg-[#214B8F]/[0.08] p-2.5 text-[#214B8F]">
                    <link.icon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="flex items-center gap-1 font-semibold text-slate-800">
                      {link.label}
                      <ChevronRight className="h-4 w-4 text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-[#214B8F]" />
                    </p>
                    <p className="mt-0.5 text-sm text-slate-500">
                      {link.description}
                    </p>
                  </div>
                </Card>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Reports are opt-in per manager — most managers won't have this. */}
      {canReports && (
        <section aria-labelledby="reports-heading" className="mt-10">
          <h2
            id="reports-heading"
            className="mb-3 text-sm font-semibold uppercase tracking-wide text-slate-500"
          >
            Business overview
          </h2>
          <SummaryCards />
        </section>
      )}
    </main>
  );
}
