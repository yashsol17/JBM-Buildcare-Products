"use client";

import { Fragment, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Plus,
  Search,
  Upload,
} from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { ApiError } from "@/lib/api";
import {
  createLead,
  getLead,
  importLeads,
  listLeads,
  updateLead,
} from "../api/leads.api";
import { Lead, LeadDetail, LeadSource, LeadStatus, PossibleDuplicate } from "../types/lead.types";
import ConvertLeadModal from "./ConvertLeadModal";

const SOURCE_LABELS: Record<LeadSource, string> = {
  WHATSAPP: "WhatsApp",
  PHONE_CALL: "Phone Call",
  WALK_IN: "Walk-In",
  REFERRAL: "Referral",
  CONTACT_FORM: "Contact Form",
  WEBSITE: "Website",
  OTHER: "Other",
};

const STATUS_LABELS: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  QUALIFIED: "Qualified",
  CONVERTED: "Converted",
  LOST: "Lost",
};

const STATUS_STYLES: Record<LeadStatus, string> = {
  NEW: "bg-blue-100 text-blue-700",
  CONTACTED: "bg-amber-100 text-amber-700",
  QUALIFIED: "bg-purple-100 text-purple-700",
  CONVERTED: "bg-green-100 text-green-700",
  LOST: "bg-slate-100 text-slate-500",
};

const STATUS_FILTERS: (LeadStatus | "ALL")[] = [
  "ALL",
  "NEW",
  "CONTACTED",
  "QUALIFIED",
  "CONVERTED",
  "LOST",
];

export default function LeadsWorkspace() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [total, setTotal] = useState(0);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState<LeadStatus | "ALL">("ALL");
  const [mineOnly, setMineOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [showAddForm, setShowAddForm] = useState(false);
  const [duplicateWarning, setDuplicateWarning] = useState<PossibleDuplicate | null>(null);

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [details, setDetails] = useState<Record<string, LeadDetail>>({});
  const [convertingLeadId, setConvertingLeadId] = useState<string | null>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importing, setImporting] = useState(false);
  const [importResult, setImportResult] = useState<string | null>(null);

  const refresh = () => {
    const timeout = setTimeout(() => {
      setLoading(true);
      listLeads({
        search: search || undefined,
        status: status === "ALL" ? undefined : status,
        mine: mineOnly || undefined,
        limit: 50,
      })
        .then((res) => {
          setLeads(res.data.items);
          setTotal(res.data.total);
        })
        .catch((err) =>
          setError(err instanceof ApiError ? err.message : "Failed to load leads")
        )
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  };

  useEffect(refresh, [search, status, mineOnly]);

  const toggleExpand = async (id: string) => {
    if (expandedId === id) {
      setExpandedId(null);
      return;
    }
    setExpandedId(id);
    if (!details[id]) {
      try {
        const res = await getLead(id);
        setDetails((prev) => ({ ...prev, [id]: res.data.lead }));
      } catch {
        // Row stays expanded, summary data is already visible.
      }
    }
  };

  const handleStatusChange = async (lead: Lead, next: LeadStatus) => {
    setError(null);
    const previousStatus = lead.status;

    // Applied immediately so the dropdown reflects the new status right
    // away instead of snapping back to the old value for the round-trip,
    // then reverted if the server rejects it.
    setLeads((prev) =>
      prev.map((l) => (l.id === lead.id ? { ...l, status: next } : l))
    );

    try {
      const res = await updateLead(lead.id, { status: next });
      setLeads((prev) => prev.map((l) => (l.id === lead.id ? res.data.lead : l)));
    } catch (err) {
      setLeads((prev) =>
        prev.map((l) => (l.id === lead.id ? { ...l, status: previousStatus } : l))
      );
      setError(err instanceof ApiError ? err.message : "Could not update status");
    }
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setImporting(true);
    setImportResult(null);
    try {
      const res = await importLeads(file);
      setImportResult(
        `Imported ${res.data.imported} lead(s)${
          res.data.skipped.length ? `, skipped ${res.data.skipped.length}` : ""
        }.`
      );
      refresh();
    } catch (err) {
      setImportResult(err instanceof ApiError ? err.message : "Import failed");
    } finally {
      setImporting(false);
    }
  };

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-slate-700">Leads</h2>
          <p className="mt-1 text-sm text-slate-500">
            {total} lead{total === 1 ? "" : "s"} · pre-purchase inquiries, not yet a customer.
          </p>
        </div>
        <div className="flex gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            onChange={handleImport}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            disabled={importing}
            onClick={() => fileInputRef.current?.click()}
            className="rounded-xl"
          >
            <Upload className="mr-1.5 h-4 w-4" />
            {importing ? "Importing..." : "Import CSV"}
          </Button>
          <Button
            type="button"
            onClick={() => setShowAddForm((v) => !v)}
            className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
          >
            <Plus className="mr-1.5 h-4 w-4" /> Add Lead
          </Button>
        </div>
      </div>

      {importResult && (
        <p className="mt-3 rounded-lg bg-slate-50 px-4 py-2 text-sm text-slate-600">
          {importResult}
        </p>
      )}

      {showAddForm && (
        <AddLeadForm
          onCancel={() => setShowAddForm(false)}
          onCreated={(dup) => {
            setShowAddForm(false);
            setDuplicateWarning(dup);
            refresh();
          }}
        />
      )}

      {duplicateWarning && (
        <p className="mt-3 flex items-center gap-2 rounded-lg bg-orange-50 px-4 py-2 text-sm text-orange-700">
          <AlertTriangle className="h-4 w-4 shrink-0" />
          This might be a duplicate of an existing {duplicateWarning.type}:{" "}
          <strong>{duplicateWarning.label}</strong>
          <button
            type="button"
            onClick={() => setDuplicateWarning(null)}
            className="ml-auto text-orange-500 hover:text-orange-700"
          >
            Dismiss
          </button>
        </p>
      )}

      <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone, email, or company..."
            className="pl-9"
          />
        </div>
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value as LeadStatus | "ALL")}
          className="rounded-lg border border-slate-200 px-3 py-2 text-sm text-slate-700"
        >
          {STATUS_FILTERS.map((s) => (
            <option key={s} value={s}>
              {s === "ALL" ? "All statuses" : STATUS_LABELS[s]}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1.5 whitespace-nowrap text-sm text-slate-600">
          <input
            type="checkbox"
            checked={mineOnly}
            onChange={(e) => setMineOnly(e.target.checked)}
            className="h-4 w-4 rounded border-slate-300"
          />
          My leads only
        </label>
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <div className="mt-4">
        {loading ? (
          <p className="text-sm text-slate-400">Loading...</p>
        ) : leads.length === 0 ? (
          <p className="text-sm text-slate-400">No leads match this filter.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-sm">
              <thead className="bg-slate-50 text-left text-slate-500">
                <tr>
                  <th className="px-4 py-2">Lead</th>
                  <th className="px-4 py-2">Source</th>
                  <th className="px-4 py-2">Status</th>
                  <th className="px-4 py-2">Assigned To</th>
                  <th className="px-4 py-2">Added</th>
                  <th className="px-4 py-2" />
                </tr>
              </thead>
              <tbody>
                {leads.map((lead) => (
                  <Fragment key={lead.id}>
                    <tr
                      onClick={() => toggleExpand(lead.id)}
                      className="cursor-pointer border-t border-slate-100 hover:bg-slate-50"
                    >
                      <td className="px-4 py-2">
                        <p className="font-medium text-slate-800">
                          {lead.name}
                          {lead.companyName && (
                            <span className="ml-1.5 text-xs font-normal text-slate-400">
                              · {lead.companyName}
                            </span>
                          )}
                        </p>
                        <p className="text-xs text-slate-500">
                          {[lead.phone, lead.email].filter(Boolean).join(" · ") || "—"}
                        </p>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                        {SOURCE_LABELS[lead.source]}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2" onClick={(e) => e.stopPropagation()}>
                        <select
                          value={lead.status}
                          disabled={lead.status === "CONVERTED"}
                          onChange={(e) => handleStatusChange(lead, e.target.value as LeadStatus)}
                          className={`rounded-full border-0 px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[lead.status]}`}
                        >
                          {(Object.keys(STATUS_LABELS) as LeadStatus[]).map((s) => (
                            <option key={s} value={s}>
                              {STATUS_LABELS[s]}
                            </option>
                          ))}
                        </select>
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-600">
                        {lead.assignedTo
                          ? `${lead.assignedTo.firstName} ${lead.assignedTo.lastName}`
                          : "Unassigned"}
                      </td>
                      <td className="whitespace-nowrap px-4 py-2 text-slate-500">
                        {new Date(lead.createdAt).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2 text-slate-400">
                        {expandedId === lead.id ? (
                          <ChevronUp className="h-4 w-4" />
                        ) : (
                          <ChevronDown className="h-4 w-4" />
                        )}
                      </td>
                    </tr>
                    {expandedId === lead.id && (
                      <tr className="border-t border-slate-100 bg-slate-50/60">
                        <td colSpan={6} className="px-4 py-3">
                          {!details[lead.id] ? (
                            <p className="text-sm text-slate-400">Loading...</p>
                          ) : (
                            <div className="grid gap-4 sm:grid-cols-2">
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                  Notes
                                </p>
                                <p className="mt-1 whitespace-pre-wrap text-sm text-slate-600">
                                  {details[lead.id].notes || "No notes."}
                                </p>
                                {lead.status !== "CONVERTED" && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="mt-3 rounded-lg"
                                    onClick={() => setConvertingLeadId(lead.id)}
                                  >
                                    Convert to Customer
                                  </Button>
                                )}
                                {details[lead.id].convertedUser && (
                                  <p className="mt-2 text-xs text-green-700">
                                    Converted to{" "}
                                    {details[lead.id].convertedUser!.firstName}{" "}
                                    {details[lead.id].convertedUser!.lastName} (
                                    {details[lead.id].convertedUser!.email})
                                  </p>
                                )}
                              </div>
                              <div>
                                <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                                  Tasks ({details[lead.id].tasks.length})
                                </p>
                                {details[lead.id].tasks.length === 0 ? (
                                  <p className="mt-1 text-sm text-slate-400">
                                    No follow-up tasks yet.
                                  </p>
                                ) : (
                                  <ul className="mt-2 space-y-1">
                                    {details[lead.id].tasks.map((t) => (
                                      <li
                                        key={t.id}
                                        className="flex items-center justify-between text-sm text-slate-600"
                                      >
                                        <span className={t.status === "DONE" ? "line-through text-slate-400" : ""}>
                                          {t.title}
                                        </span>
                                        <span className="text-xs text-slate-400">
                                          {new Date(t.dueDate).toLocaleDateString()}
                                        </span>
                                      </li>
                                    ))}
                                  </ul>
                                )}
                              </div>
                            </div>
                          )}
                        </td>
                      </tr>
                    )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {convertingLeadId && (
        <ConvertLeadModal
          leadId={convertingLeadId}
          onClose={() => setConvertingLeadId(null)}
          onConverted={() => {
            const convertedId = convertingLeadId;
            setConvertingLeadId(null);
            getLead(convertedId)
              .then((res) => setDetails((prev) => ({ ...prev, [convertedId]: res.data.lead })))
              .catch(() => setDetails((prev) => {
                const next = { ...prev };
                delete next[convertedId];
                return next;
              }));
            refresh();
          }}
        />
      )}
    </Card>
  );
}

function AddLeadForm({
  onCancel,
  onCreated,
}: {
  onCancel: () => void;
  onCreated: (dup: PossibleDuplicate | null) => void;
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [source, setSource] = useState<LeadSource>("OTHER");
  const [notes, setNotes] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError("Name must be at least 2 characters");
      return;
    }

    setSubmitting(true);
    try {
      const res = await createLead({
        name: name.trim(),
        phone: phone || undefined,
        email: email || undefined,
        companyName: companyName || undefined,
        source,
        notes: notes || undefined,
      });
      onCreated(res.data.possibleDuplicate);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add lead");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Card className="mt-4 rounded-xl border border-slate-200 bg-slate-50/50 p-5">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="lead-name">Name</Label>
            <Input id="lead-name" value={name} onChange={(e) => setName(e.target.value)} className="h-10 rounded-xl" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="lead-phone">Phone</Label>
            <Input
              id="lead-phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="h-10 rounded-xl"
            />
          </div>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="lead-email">Email (optional)</Label>
            <Input id="lead-email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} className="h-10 rounded-xl" />
          </div>
          <div className="space-y-1">
            <Label htmlFor="lead-company">Company (optional)</Label>
            <Input id="lead-company" value={companyName} onChange={(e) => setCompanyName(e.target.value)} className="h-10 rounded-xl" />
          </div>
        </div>
        <div className="space-y-1">
          <Label htmlFor="lead-source">Source</Label>
          <select
            id="lead-source"
            value={source}
            onChange={(e) => setSource(e.target.value as LeadSource)}
            className="h-10 w-full rounded-xl border border-slate-200 px-3 text-sm"
          >
            {(Object.keys(SOURCE_LABELS) as LeadSource[]).map((s) => (
              <option key={s} value={s}>
                {SOURCE_LABELS[s]}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <Label htmlFor="lead-notes">Notes</Label>
          <Textarea id="lead-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={2} />
        </div>
        <div className="flex gap-3">
          <Button type="submit" disabled={submitting} className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]">
            {submitting ? "Adding..." : "Add Lead"}
          </Button>
          <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
            Cancel
          </Button>
        </div>
      </form>
    </Card>
  );
}
