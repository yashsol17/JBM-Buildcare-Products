"use client";

import Link from "next/link";
import { AlertTriangle } from "lucide-react";

import { useAuth } from "@/features/auth/context/AuthContext";
import ProfileForm from "@/features/profile/components/ProfileForm";
import { useT } from "@/features/i18n/context/LanguageContext";
import LocationSummaryCard from "@/features/profile/components/LocationSummaryCard";
import LogoutButton from "@/features/auth/components/LogoutButton";
import { SpinnerBlock } from "@/components/ui/spinner";

export default function ProfilePage() {
  const t = useT();
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <SpinnerBlock />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-ink-500">
          <Link href="/login?next=/profile" className="font-semibold text-brand">
            {t("nav.signIn")}
          </Link>{" "}
          {t("profile.signInToView")}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-brand">{t("profile.title")}</h1>
          <p className="mt-1 text-sm text-ink-500">
            {t("profile.subtitle")}
          </p>
        </div>
        <LogoutButton />
      </div>

      {!user.phone && (
        <div className="mt-6 flex items-start gap-3 rounded-2xl border border-orange-200 bg-orange-50 p-4">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-orange-600" />
          <div>
            <p className="font-medium text-orange-800">{t("profile.addMobile")}</p>
            <p className="text-sm text-orange-700">
              {t("profile.addMobileHint")}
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
