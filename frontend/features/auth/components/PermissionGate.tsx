"use client";

import Link from "next/link";
import { Lock } from "lucide-react";

import { Card } from "@/components/ui/card";
import { useAuth } from "../context/AuthContext";
import { userCan } from "../hooks/useCan";
import { Permission } from "../types/auth.types";

interface PermissionGateProps {
  permission: Permission;
  /** Where "Back to Dashboard" should point for this area. */
  dashboardHref: string;
  children: React.ReactNode;
}

/**
 * UI-side gate only — the API independently enforces the same permission, so
 * this is about not showing someone a page they can't use, not about security.
 */
export default function PermissionGate({
  permission,
  dashboardHref,
  children,
}: PermissionGateProps) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="py-10 text-center text-slate-400">Loading...</p>;
  }

  if (!userCan(user, permission)) {
    return (
      <Card className="flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-5">
        <Lock className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
        <div>
          <p className="font-medium text-orange-800">You don&apos;t have access</p>
          <p className="text-sm text-orange-700">
            An Admin needs to grant you this permission before you can use this
            section.
          </p>
          <Link
            href={dashboardHref}
            className="mt-2 inline-block text-sm font-semibold text-[#214B8F] hover:underline"
          >
            Back to Dashboard
          </Link>
        </div>
      </Card>
    );
  }

  return <>{children}</>;
}
