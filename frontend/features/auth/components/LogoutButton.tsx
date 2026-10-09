"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";

import { Button } from "@/components/ui/button";
import { api } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";
import { useAuth } from "../context/AuthContext";

export default function LogoutButton() {
  const t = useT();
  const router = useRouter();
  const { setUser } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleLogout = async () => {
    setLoading(true);
    try {
      await api.post("/auth/logout");
    } finally {
      setUser(null);
      router.push("/login");
    }
  };

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={handleLogout}
      disabled={loading}
      className="shrink-0 rounded-xl"
    >
      <LogOut className="mr-2 h-4 w-4" />
      {loading ? t("staff.signingOut") : t("staff.signOut")}
    </Button>
  );
}
