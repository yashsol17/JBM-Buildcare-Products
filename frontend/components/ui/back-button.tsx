import Link from "next/link";
import { ChevronLeft } from "lucide-react";

interface BackButtonProps {
  href: string;
  label: string;
  className?: string;
}

export default function BackButton({ href, label, className = "" }: BackButtonProps) {
  return (
    <Link
      href={href}
      className={`inline-flex items-center gap-1 rounded-xl px-3 py-2 text-base font-medium text-[#214B8F] hover:bg-[#eff4fb] active:bg-[#e0e9f7] ${className}`}
    >
      <ChevronLeft className="h-5 w-5" />
      {label}
    </Link>
  );
}
