"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { CalendarClock, PackageCheck, ShieldCheck } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { getBatch } from "@/features/batches/api/batches.api";
import { ProductBatch } from "@/features/batches/types/batch.types";

export default function BatchScanPage() {
  const params = useParams<{ id: string }>();
  const [batch, setBatch] = useState<ProductBatch | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    getBatch(params.id)
      .then((res) => setBatch(res.data.batch))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Batch not found")
      )
      .finally(() => setLoading(false));
  }, [params.id]);

  return (
    <main className="mx-auto flex min-h-screen max-w-md flex-col items-center justify-center px-4 py-16">
      <div className="mb-6 flex items-center gap-2">
        <ShieldCheck className="h-6 w-6 text-[#214B8F]" />
        <h1 className="text-xl font-bold text-[#214B8F]">
          JBM Buildcare Products
        </h1>
      </div>

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : error || !batch ? (
        <Card className="w-full rounded-2xl border border-slate-200 p-6 text-center">
          <p className="font-medium text-slate-800">Batch not found</p>
          <p className="mt-1 text-sm text-slate-500">
            {error ?? "This QR code doesn't match any recorded batch."}
          </p>
        </Card>
      ) : (
        <Card className="w-full rounded-2xl border border-slate-200 p-6">
          <p className="text-center text-sm text-slate-500">
            Batch Traceability
          </p>
          <p className="mt-1 text-center text-2xl font-bold text-slate-800">
            {batch.batchNumber}
          </p>

          <div className="mt-6 space-y-4">
            <div className="flex items-center gap-3">
              <PackageCheck className="h-5 w-5 shrink-0 text-[#214B8F]" />
              <div>
                <p className="text-xs text-slate-500">Manufacturing date</p>
                <p className="font-medium text-slate-800">
                  {new Date(batch.manufacturingDate).toLocaleDateString(
                    "en-IN",
                    { day: "2-digit", month: "long", year: "numeric" }
                  )}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <CalendarClock className="h-5 w-5 shrink-0 text-[#214B8F]" />
              <div>
                <p className="text-xs text-slate-500">Expiry date</p>
                <p className="font-medium text-slate-800">
                  {new Date(batch.expiryDate).toLocaleDateString("en-IN", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </div>
        </Card>
      )}
    </main>
  );
}
