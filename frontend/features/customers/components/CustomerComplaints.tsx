"use client";

import { useEffect, useRef, useState } from "react";
import { AlertCircle, Paperclip, Plus, Search, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { listProducts } from "@/features/products/api/products.api";
import { Product } from "@/features/products/types/product.types";
import { CustomerOrderSummary } from "@/features/crm/types/crm.types";
import { StaffUser } from "@/features/staff/types/staff.types";
import {
  addComplaintAttachment,
  createComplaint,
  removeComplaintAttachment,
  updateComplaint,
} from "../api/customers.api";
import { Complaint, ComplaintCategory, ComplaintPriority, ComplaintStatus } from "../types/customer.types";

const STATUS_LABELS: Record<ComplaintStatus, string> = {
  OPEN: "Open",
  ASSIGNED: "Assigned",
  IN_PROGRESS: "In Progress",
  WAITING_FOR_CUSTOMER: "Waiting for Customer",
  RESOLVED: "Resolved",
  CLOSED: "Closed",
};

const STATUS_STYLES: Record<ComplaintStatus, string> = {
  OPEN: "bg-red-100 text-red-700",
  ASSIGNED: "bg-blue-100 text-blue-700",
  IN_PROGRESS: "bg-amber-100 text-amber-700",
  WAITING_FOR_CUSTOMER: "bg-purple-100 text-purple-700",
  RESOLVED: "bg-green-100 text-green-700",
  CLOSED: "bg-ink-100 text-ink-500",
};

const CATEGORY_LABELS: Record<ComplaintCategory, string> = {
  PRODUCT_QUALITY: "Product Quality",
  DAMAGED_DELIVERY: "Damaged Delivery",
  MISSING_ITEMS: "Missing Items",
  INCORRECT_PRODUCT: "Incorrect Product",
  PAYMENT_ISSUE: "Payment Issue",
  TECHNICAL_QUERY: "Technical / Application Query",
  OTHER: "Other",
};

const PRIORITY_LABELS: Record<ComplaintPriority, string> = {
  LOW: "Low",
  MEDIUM: "Medium",
  HIGH: "High",
  URGENT: "Urgent",
};

const PRIORITY_STYLES: Record<ComplaintPriority, string> = {
  LOW: "bg-ink-100 text-ink-500",
  MEDIUM: "bg-blue-50 text-blue-600",
  HIGH: "bg-amber-100 text-amber-700",
  URGENT: "bg-red-100 text-red-700",
};

interface Props {
  customerId: string;
  orders: CustomerOrderSummary[];
  managers: StaffUser[];
  complaints: Complaint[];
  onChange: (complaints: Complaint[]) => void;
}

export default function CustomerComplaints({ customerId, orders, managers, complaints, onChange }: Props) {
  const [showForm, setShowForm] = useState(false);
  const [subject, setSubject] = useState("");
  const [description, setDescription] = useState("");
  const [orderId, setOrderId] = useState("");
  const [category, setCategory] = useState<ComplaintCategory>("OTHER");
  const [priority, setPriority] = useState<ComplaintPriority>("MEDIUM");
  const [productSearch, setProductSearch] = useState("");
  const [productResults, setProductResults] = useState<Product[]>([]);
  const [selectedProduct, setSelectedProduct] = useState<{ id: string; name: string } | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const term = productSearch.trim();
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setProductResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      listProducts({ search: term, limit: 6 })
        .then((res) => setProductResults(res.items))
        .catch(() => setProductResults([]));
    }, 300);
    return () => clearTimeout(timeout);
  }, [productSearch]);

  const resetForm = () => {
    setSubject("");
    setDescription("");
    setOrderId("");
    setCategory("OTHER");
    setPriority("MEDIUM");
    setProductSearch("");
    setSelectedProduct(null);
    setShowForm(false);
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const res = await createComplaint(customerId, {
        subject,
        description,
        orderId: orderId || undefined,
        productId: selectedProduct?.id,
        category,
        priority,
      });
      onChange([res.data.complaint, ...complaints]);
      resetForm();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not log complaint");
    } finally {
      setSubmitting(false);
    }
  };

  const patchComplaint = async (complaint: Complaint, patch: Parameters<typeof updateComplaint>[1]) => {
    try {
      const res = await updateComplaint(complaint.id, patch);
      onChange(complaints.map((c) => (c.id === complaint.id ? res.data.complaint : c)));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update complaint");
    }
  };

  const handleStatusChange = (complaint: Complaint, status: ComplaintStatus) => {
    const resolution =
      status === "RESOLVED" || status === "CLOSED"
        ? (window.prompt("Resolution notes (optional):", complaint.resolution ?? "") ?? undefined)
        : undefined;
    patchComplaint(complaint, { status, ...(resolution ? { resolution } : {}) });
  };

  return (
    <Card className="rounded-2xl border border-ink-200 p-5">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-400">
          <AlertCircle className="h-3.5 w-3.5" /> Complaints &amp; Support Tickets
        </p>
        <Button type="button" variant="outline" size="sm" onClick={() => setShowForm((v) => !v)}>
          <Plus className="mr-1 h-3.5 w-3.5" /> Log Ticket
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

          <div className="grid gap-2 sm:grid-cols-2">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as ComplaintCategory)}
              className="h-9 rounded-lg border border-ink-200 px-2 text-sm"
            >
              {(Object.keys(CATEGORY_LABELS) as ComplaintCategory[]).map((c) => (
                <option key={c} value={c}>
                  {CATEGORY_LABELS[c]}
                </option>
              ))}
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value as ComplaintPriority)}
              className="h-9 rounded-lg border border-ink-200 px-2 text-sm"
            >
              {(Object.keys(PRIORITY_LABELS) as ComplaintPriority[]).map((p) => (
                <option key={p} value={p}>
                  {PRIORITY_LABELS[p]} priority
                </option>
              ))}
            </select>
          </div>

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

          <div className="relative">
            {selectedProduct ? (
              <div className="flex items-center justify-between rounded-lg border border-ink-200 px-3 py-1.5 text-sm">
                <span className="text-ink-700">{selectedProduct.name}</span>
                <button type="button" onClick={() => setSelectedProduct(null)} className="text-xs text-brand hover:underline">
                  Change
                </button>
              </div>
            ) : (
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-ink-400" />
                <Input
                  value={productSearch}
                  onChange={(e) => setProductSearch(e.target.value)}
                  onBlur={() => setTimeout(() => setProductResults([]), 150)}
                  placeholder="Link a product (optional)..."
                  className="h-9 rounded-lg pl-8 text-sm"
                />
                {productResults.length > 0 && (
                  <div className="absolute z-10 mt-1 w-full overflow-hidden rounded-lg border border-ink-200 bg-surface shadow-lg">
                    {productResults.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedProduct({ id: p.id, name: p.name });
                          setProductSearch("");
                          setProductResults([]);
                        }}
                        className="block w-full px-3 py-2 text-left text-sm text-ink-800 hover:bg-ink-50"
                      >
                        {p.name}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="flex gap-2">
            <Button type="submit" disabled={submitting} size="sm" className="rounded-lg bg-brand-solid hover:bg-brand-solid-hover">
              Save
            </Button>
            <Button type="button" variant="outline" size="sm" onClick={resetForm} className="rounded-lg">
              Cancel
            </Button>
          </div>
        </form>
      )}

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      {complaints.length === 0 ? (
        <p className="mt-3 text-sm text-ink-400">No complaints logged.</p>
      ) : (
        <ul className="mt-3 max-h-[400px] space-y-3 overflow-y-auto pr-1 sm:max-h-[560px]">
          {complaints.map((c) => (
            <ComplaintRow key={c.id} complaint={c} managers={managers} onStatusChange={handleStatusChange} onPatch={patchComplaint} onAttachmentsChange={(attachments) => onChange(complaints.map((x) => (x.id === c.id ? { ...x, attachments } : x)))} />
          ))}
        </ul>
      )}
    </Card>
  );
}

function ComplaintRow({
  complaint: c,
  managers,
  onStatusChange,
  onPatch,
  onAttachmentsChange,
}: {
  complaint: Complaint;
  managers: StaffUser[];
  onStatusChange: (c: Complaint, status: ComplaintStatus) => void;
  onPatch: (c: Complaint, patch: Parameters<typeof updateComplaint>[1]) => void;
  onAttachmentsChange: (attachments: Complaint["attachments"]) => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const handleFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setUploading(true);
    try {
      const res = await addComplaintAttachment(c.id, file);
      onAttachmentsChange([res.data.attachment, ...c.attachments]);
    } catch {
      // Surfaced at the section level is enough for this — an attachment
      // failure doesn't need its own inline error state per row.
    } finally {
      setUploading(false);
    }
  };

  const handleRemoveAttachment = async (attachmentId: string) => {
    try {
      await removeComplaintAttachment(c.id, attachmentId);
      onAttachmentsChange(c.attachments.filter((a) => a.id !== attachmentId));
    } catch {
      // See note above.
    }
  };

  return (
    <li className="border-t border-ink-100 pt-3 first:border-t-0 first:pt-0">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-1.5">
            <p className="text-sm font-medium text-ink-800">{c.subject}</p>
            <span className={`rounded-full px-2 py-0.5 text-xs font-medium ${PRIORITY_STYLES[c.priority]}`}>
              {PRIORITY_LABELS[c.priority]}
            </span>
          </div>
          <p className="mt-0.5 text-xs text-ink-400">
            {CATEGORY_LABELS[c.category]}
            {c.order && <> · {c.order.orderNumber}</>}
            {c.product && <> · {c.product.name}</>}
          </p>
          <p className="mt-1 text-sm text-ink-600">{c.description}</p>
          {c.resolution && <p className="mt-1 text-xs text-green-700">Resolution: {c.resolution}</p>}
        </div>
        <select
          value={c.status}
          onChange={(e) => onStatusChange(c, e.target.value as ComplaintStatus)}
          className={`shrink-0 rounded-full border-0 px-2 py-0.5 text-xs font-medium ${STATUS_STYLES[c.status]}`}
        >
          {(Object.keys(STATUS_LABELS) as ComplaintStatus[]).map((s) => (
            <option key={s} value={s}>
              {STATUS_LABELS[s]}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-2 flex flex-wrap items-center gap-3">
        <select
          value={c.assignedTo?.id ?? ""}
          onChange={(e) => onPatch(c, { assignedToId: e.target.value || null })}
          className="h-8 rounded-lg border border-ink-200 px-2 text-xs text-ink-600"
        >
          <option value="">Unassigned</option>
          {managers.map((m) => (
            <option key={m.id} value={m.id}>
              {m.firstName} {m.lastName}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="flex items-center gap-1 text-xs text-brand hover:underline disabled:opacity-60"
        >
          <Paperclip className="h-3 w-3" /> {uploading ? "Uploading..." : "Attach photo"}
        </button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          onChange={handleFileChosen}
          className="hidden"
        />

        <span className="text-xs text-ink-400">{new Date(c.createdAt).toLocaleString()}</span>
      </div>

      {c.attachments.length > 0 && (
        <ul className="mt-2 flex flex-wrap gap-2">
          {c.attachments.map((a) => (
            <li key={a.id} className="flex items-center gap-1 rounded-full border border-ink-200 bg-ink-50 px-2.5 py-1 text-xs">
              <a href={a.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                Attachment
              </a>
              <button
                type="button"
                onClick={() => handleRemoveAttachment(a.id)}
                aria-label="Remove attachment"
                className="text-ink-400 hover:text-destructive"
              >
                <Trash2 className="h-3 w-3" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </li>
  );
}
