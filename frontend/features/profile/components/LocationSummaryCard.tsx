"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { MapPin, Plus } from "lucide-react";

import { Card } from "@/components/ui/card";
import { ApiError } from "@/lib/api";
import { listAddresses } from "@/features/addresses/api/addresses.api";
import { Address } from "@/features/addresses/types/address.types";

export default function LocationSummaryCard() {
  const [address, setAddress] = useState<Address | null | undefined>(undefined);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    listAddresses()
      .then((res) => {
        const list = res.data.addresses;
        setAddress(list.find((a) => a.isDefault) ?? list[0] ?? null);
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load address")
      );
  }, []);

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-700">
        <MapPin className="h-5 w-5 text-[#214B8F]" /> Location
      </h2>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {address === undefined ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : address === null ? (
          <div>
            <p className="text-sm text-slate-500">
              You haven&apos;t saved a delivery address yet.
            </p>
            <Link
              href="/addresses"
              className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-[#214B8F] hover:underline"
            >
              <Plus className="h-4 w-4" /> Add an address
            </Link>
          </div>
        ) : (
          <div>
            <p className="font-medium text-slate-800">{address.fullName}</p>
            <p className="mt-1 text-sm text-slate-500">
              {address.line1}
              {address.line2 ? `, ${address.line2}` : ""}, {address.city},{" "}
              {address.state} {address.postalCode}
            </p>
            <p className="text-sm text-slate-500">{address.phone}</p>
            <Link
              href="/addresses"
              className="mt-3 inline-block text-sm font-semibold text-[#214B8F] hover:underline"
            >
              Manage addresses
            </Link>
          </div>
        )}
      </div>
    </Card>
  );
}
