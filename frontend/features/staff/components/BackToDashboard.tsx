"use client";

import BackButton from "@/components/ui/back-button";
import { useT } from "@/features/i18n/context/LanguageContext";

/**
 * The "Back to Dashboard" link that sits at the top of every staff section.
 *
 * It exists as its own component purely so the label can be translated: the
 * twelve section pages that use it are otherwise plain layout shells with no
 * hooks, and giving each one a `useT()` just for one string would drag them
 * all into client-component territory for no other reason.
 */
export default function BackToDashboard({
  href,
}: {
  href: "/admin" | "/manager";
}) {
  const t = useT();
  return <BackButton href={href} label={t("staff.backToDashboard")} className="mb-4" />;
}
