"use client";

import { useState } from "react";
import { ArrowRight, QrCode, X } from "lucide-react";

import { Card } from "@/components/ui/card";
import BatchQrGenerator from "./BatchQrGenerator";

/**
 * Sits in the admin dashboard's "Needs Your Attention" grid, matching the
 * other small metric cards' size and layout (see AttentionCards.tsx) even
 * though it isn't a metric itself — there's no count to show, just an
 * action. Opens the full generator in an overlay on click rather than
 * navigating, since there's no dedicated page for it to link to.
 */
export default function BatchQrGeneratorTile() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="group rounded-xl text-left outline-none focus-visible:ring-3 focus-visible:ring-brand/40"
      >
        <Card className="h-full flex-row items-center rounded-xl border border-ink-200/70 px-3.5 shadow-[0_1px_2px_rgba(15,23,42,0.03)] transition-all group-hover:-translate-y-0.5 group-hover:shadow-[0_6px_16px_-10px_rgba(15,23,42,0.2)] [--card-spacing:0.75rem]">
          <span className="inline-flex shrink-0 rounded-lg bg-brand-subtle p-2 text-brand">
            <QrCode className="h-4 w-4" />
          </span>

          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium text-ink-700">Batch QR Generator</p>
            <p className="truncate text-xs text-ink-400">Generate a printable batch label</p>
          </div>

          <ArrowRight className="h-4 w-4 shrink-0 text-ink-300 transition-transform group-hover:translate-x-0.5 group-hover:text-brand" />
        </Card>
      </button>

      {open && (
        <div
          onClick={() => setOpen(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
        >
          {/* BatchQrGenerator already renders its own bordered Card — this
              wrapper only positions it and the close button, rather than
              nesting a second box around it. */}
          <div
            role="dialog"
            aria-modal="true"
            onClick={(e) => e.stopPropagation()}
            className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="absolute right-3 top-3 z-10 rounded-lg bg-surface p-1.5 text-ink-400 shadow-sm hover:bg-ink-100 hover:text-ink-700"
            >
              <X className="h-4 w-4" />
            </button>
            <BatchQrGenerator />
          </div>
        </div>
      )}
    </>
  );
}
