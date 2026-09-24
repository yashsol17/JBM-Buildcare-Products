"use client";

import { useState } from "react";
import { AlertCircle, Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { createComplaint, updateComplaint } from "../api/customers.api";
import { Complaint, ComplaintStatus } from "../types/customer.types";
import { CustomerOrderSummary } from "@/features/crm/types/crm.types";

const STATUS_LABELS: Record<ComplaintStatus, string> = {
  OPEN: "Open",
  IN_PROGRESS: "In Progress",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const STATUS_STYLES: Record<ComplaintStatus, string> = {
  OPEN: "bg-red-100 text-red-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-ink-100 text-ink-500",
};

interface Props {
  customerId: string;
  orders: CustomerOrderSummary[];
  complaints: Complaint[];
  onChange: (complaints: Complaint[]) => void;
}

export default function CustomerComplaints({ customerId, orders, complaints, onChange }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [orderId, setOrderId] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await createComplaint(customerId, subject, description, orderId || undefined);
      onChange([res.data.complaint, ...complaints]);
      setSubject("");
      setDescription("");
      setOrderId("");
      setShowForm(false);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not log complaint");
    } finally {
      setSubmitting(false);
    }
  };

  const handleStatusChange = async (complaint: Complaint, status: ComplaintStatus) => {
    const resolution =
      status === "RESOLVED" || status === "CLOSED"
        ? (window.prompt("Resolution notes (optional):", complaint.resolution ?? "") ?? undefined)
        : undefined;
    try {
      const res = await updateComplaint(complaint.id, status, resolution || undefined);
      onChange(complaints.map((c) => (c.id === complaint.id ? res.data.complaint : c)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update complaint");
    }
  };

  return (
    <Card className="rounded-2xl border border-ink-200 p-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-400">
          <AlertCircle className="h-3.5 w-3.5" /> Complaints
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => setShowForm((v) => !v)}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Log Complaint
        </Button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="mt-3 space-y-2 rounded-lg border border-ink-200 p-3">
          <Input
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Subject"
            required
            className="h-9 rounded-lg"
          />
          <Textarea
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="What happened?"
            rows={2}
            required
          />
          {orders.length > 0 && (
            <select
              value={orderId}
              onChange={(e) => setOrderId(e.target.value)}
              className="h-9 w-full rounded-lg border border-ink-200 px-2 text-sm"
            >
              <option value="">Not linked to a specific order</option>
              {orders.map((o) => (
                <option key={o.id} value={o.id}>
                  {o.orderNumber}
                </option>
              ))}
            </select>
          )}
          <div className="flex gap-2">
            <Button type="submit" disabled={submitting} size="sm" className="rounded-lg bg-brand-solid hover:bg-brand-solid-hover">
              Save
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={() => setShowForm(false)} className="rounded-lg">
              Cancel
            </Button>
          </div>
        </form>
      )}

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      {complaints.length === 0 ? (
        <p className="mt-3 text-sm text-ink-400">No complaints logged.</p>
      ) : (
        <ul className="mt-3 space-y-3">
          {complaints.map((c) => (
            <li key={c.id} className="border-t border-ink-100 pt-3 first:border-t-0 first:pt-0">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-ink-800">
                    {c.subject}
                    {c.order && <span className="ml-1.5 text-xs font-normal text-ink-400">· {c.order.orderNumber}</span>}
                  </p>
                  <p className="mt-0.5 text-sm text-ink-600">{c.description}</p>
                  {c.resolution && (
                    <p className="mt-1 text-xs text-green-700">Resolution: {c.resolution}</p>
                  )}
                </div>
                <select
                  value={c.status}
                  onChange={(e) => handleStatusChange(c, e.target.value as ComplaintStatus)}
                  className={`shrink-0 rounded-full border-0 px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[c.status]}`}
                >
                  {(Object.keys(STATUS_LABELS) as ComplaintStatus[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUS_LABELS[s]}
                    </option>
                  ))}
                </select>
              </div>
              <p className="mt-1 text-xs text-ink-400">{new Date(c.createdAt).toLocaleString()}</p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
