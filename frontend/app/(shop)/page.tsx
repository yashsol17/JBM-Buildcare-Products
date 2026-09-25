"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

import { useAuth } from "@/features/auth/context/AuthContext";
import { ROLE_REDIRECT } from "@/features/auth/constants/auth.constantss";

/**
 * Staff (admin/manager) opening the app fresh — e.g. an Android app cold
 * start after being swiped from recents — should land on their dashboard,
 * not the storefront. Everyone else (guests and regular customers) still
 * goes to the product catalogue, same as before.
 */
export default function Home() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    router.replace(user ? ROLE_REDIRECT[user.role] : "/products");
  }, [loading, user, router]);

  return null;
}
