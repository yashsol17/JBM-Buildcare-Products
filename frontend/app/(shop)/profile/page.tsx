"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { useAuth } from "@/features/auth/context/AuthContext";
import ProfileForm from "@/features/profile/components/ProfileForm";
import LocationSummaryCard from "@/features/profile/components/LocationSummaryCard";

export default function ProfilePage() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center text-slate-400">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-500">
          <Link href="/login?next=/profile" className="font-semibold text-[#214B8F]">
            Sign in
          </Link>{" "}
          to view your profile.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <h1 className="text-2xl font-bold text-[#214B8F]">My Profile</h1>
      <p className="mt-1 text-sm text-slate-500">
        Keep your details up to date so we can reach you about your orders.
      </p>

      {!user.phone && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
          <div>
            <p className="font-medium text-orange-800">Add your mobile number</p>
            <p className="text-sm text-orange-700">
              A mobile number is required on your account so we can contact you about
              orders and deliveries.
            </p>
          </div>
        </div>
      )}

      <div className="mt-6 space-y-6">
        <ProfileForm user={user} />
        <LocationSummaryCard />
      </div>
    </main>
  );
}
