"use client";

import { useEffect, useState } from "react";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import { listCustomers } from "@/features/crm/api/crm.api";
import { CustomerSummary } from "@/features/crm/types/crm.types";
import { convertLead } from "../api/leads.api";

interface ConvertLeadModalProps {
  leadId: string;
  onClose: () => void;
  onConverted: () => void;
}

export default function ConvertLeadModal({ leadId, onClose, onConverted }: ConvertLeadModalProps) {
  const [search, setSearch] = useState("");
  const [results, setResults] = useState<CustomerSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [selected, setSelected] = useState<CustomerSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (search.trim().length < 2) {
        setResults([]);
        return;
      }
      setLoading(true);
      listCustomers({ search: search.trim(), limit: 8 })
        .then((res) => setResults(res.data.items))
        .catch(() => setResults([]))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  }, [search]);

  const handleConfirm = async () => {
    if (!selected) return;
    setSubmitting(true);
    setError(null);
    try {
      await convertLead(leadId, selected.id);
      onConverted();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not convert lead");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="convert-lead-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <h2 id="convert-lead-title" className="text-lg font-semibold text-slate-800">
            Convert to Customer
          </h2>
          <button type="button" onClick={onClose} aria-label="Close" className="text-slate-400 hover:text-slate-600">
            <X className="h-5 w-5" />
          </button>
        </div>
        <p className="mt-1 text-sm text-slate-500">
          Link this lead to the customer account they registered or ordered with.
        </p>

        <div className="relative mt-4">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setSelected(null);
            }}
            placeholder="Search customer by name, email, or phone..."
            className="pl-9"
            autoFocus
          />
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="mt-2 max-h-56 overflow-y-auto">
          {loading && <p className="px-1 py-2 text-sm text-slate-400">Searching...</p>}
          {!loading && search.trim().length >= 2 && results.length === 0 && (
            <p className="px-1 py-2 text-sm text-slate-400">No matching customer accounts found.</p>
          )}
          {results.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setSelected(c)}
              className={`flex w-full flex-col items-start rounded-lg px-3 py-2 text-left text-sm hover:bg-slate-50 ${
                selected?.id === c.id ? "bg-slate-100 ring-1 ring-[#214B8F]" : ""
              }`}
            >
              <span className="font-medium text-slate-800">
                {c.firstName} {c.lastName}
              </span>
              <span className="text-xs text-slate-500">
                {[c.email, c.phone].filter(Boolean).join(" · ")}
              </span>
            </button>
          ))}
        </div>

        <div className="mt-5 flex gap-3">
          <Button
            type="button"
            disabled={!selected || submitting}
            onClick={handleConfirm}
            className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
          >
            {submitting ? "Converting..." : "Confirm Conversion"}
          </Button>
          <Button type="button" variant="outline" onClick={onClose} className="rounded-xl">
            Cancel
          </Button>
        </div>
      </div>
    </div>
  );
}
