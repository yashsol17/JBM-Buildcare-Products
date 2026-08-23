"use client";

import { GoogleOAuthProvider } from "@react-oauth/google";

import ThemeToggle from "@/features/theme/components/ThemeToggle";
import LanguageToggle from "@/features/i18n/components/LanguageToggle";

const GOOGLE_CLIENT_ID = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID ?? "";

export default function AuthGroupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <GoogleOAuthProvider clientId={GOOGLE_CLIENT_ID}>
      {/* The auth screens have no header of their own, but they're where a
          returning user lands first — so the switch has to be reachable here
          too, in the same top-right position as everywhere else. */}
      <div className="pointer-events-none fixed right-4 top-4 z-40">
        <div className="pointer-events-auto flex items-center gap-2">
          <LanguageToggle className="bg-surface/80 backdrop-blur" />
          <ThemeToggle className="bg-surface/80 backdrop-blur" />
        </div>
      </div>

      {children}
    </GoogleOAuthProvider>
  );
}
