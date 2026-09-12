"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "../context/AuthContext";
import { Role } from "../types/auth.types";
import { SpinnerBlock } from "@/components/ui/spinner";

interface RoleGuardProps {
  role: Role;
  children: ReactNode;
}

/**
 * The API and the storefront are on unrelated domains, so the session cookie
 * is never sent to the frontend's own server — a server-side check (Next.js
 * middleware reading the incoming request's cookie header) always sees an
 * empty cookie and can never authenticate. The browser is the only place
 * that actually holds the cookie, so the gate has to run client-side.
 */
export default function RoleGuard({ role, children }: RoleGuardProps) {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user?.role !== role) {
      router.replace("/login");
    }
  }, [loading, user, role, router]);

  if (loading || user?.role !== role) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <SpinnerBlock />
      </div>
    );
  }

  return <>{children}</>;
}
