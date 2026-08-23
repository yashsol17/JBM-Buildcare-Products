"use client";

import { MessageCircle } from "lucide-react";

import Tooltip from "@/components/ui/tooltip";
import { useT } from "@/features/i18n/context/LanguageContext";

const RAW_NUMBER = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
const DEFAULT_MESSAGE = "Hi, I'd like to know more about your products.";

/**
 * Floating click-to-chat button. Renders nothing until a real WhatsApp
 * number is configured, rather than shipping a dead or wrong link.
 */
export default function WhatsAppButton() {
  const t = useT();
  const number = RAW_NUMBER?.replace(/[^0-9]/g, "");
  if (!number) return null;

  const href = `https://wa.me/${number}?text=${encodeURIComponent(DEFAULT_MESSAGE)}`;

  return (
    <Tooltip content={t("contact.whatsapp")} side="left">
      <a
        href={href}
        target="_blank"
        rel="noopener noreferrer"
        aria-label={t("contact.whatsapp")}
        className="fixed bottom-5 right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#25D366] text-white shadow-lg shadow-black/20 transition-transform hover:scale-105"
      >
        <MessageCircle className="h-7 w-7" fill="white" strokeWidth={0} />
      </a>
    </Tooltip>
  );
}
