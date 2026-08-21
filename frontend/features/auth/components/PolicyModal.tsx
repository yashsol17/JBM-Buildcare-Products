"use client";

import { useEffect } from "react";
import Link from "next/link";
import { FileText, ShieldCheck, X } from "lucide-react";

import { Button } from "@/components/ui/button";

interface PolicyModalProps {
  onAgree: () => void;
  onClose: () => void;
}

/**
 * Doesn't duplicate the full Terms/Privacy text inline — that content already
 * lives on /terms and /privacy, and copying it here would just be one more
 * place for the two to drift out of sync. This is the consent checkpoint;
 * the linked pages remain the source of truth.
 */
export default function PolicyModal({ onAgree, onClose }: PolicyModalProps) {
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="policy-modal-title"
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <h2
            id="policy-modal-title"
            className="text-lg font-semibold text-slate-800"
          >
            Terms &amp; Privacy
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="text-slate-400 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <p className="mt-2 text-sm text-slate-500">
          By continuing, you agree to how we handle orders, payments and your
          personal information.
        </p>

        <div className="mt-4 space-y-2">
          <Link
            href="/terms"
            target="_blank"
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <FileText className="h-4 w-4 text-[#214B8F]" /> Terms &amp; Conditions
          </Link>
          <Link
            href="/privacy"
            target="_blank"
            className="flex items-center gap-2.5 rounded-xl border border-slate-200 p-3 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            <ShieldCheck className="h-4 w-4 text-[#214B8F]" /> Privacy Policy
          </Link>
        </div>

        <div className="mt-6 flex gap-3">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="flex-1 rounded-xl"
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={onAgree}
            className="flex-1 rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
          >
            I Agree
          </Button>
        </div>
      </div>
    </div>
  );
}
