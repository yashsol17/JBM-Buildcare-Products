"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { Building2, Star } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { SpinnerBlock } from "@/components/ui/spinner";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import { listStaff } from "@/features/staff/api/staff.api";
import { StaffUser } from "@/features/staff/types/staff.types";
import { listQuotations } from "@/features/quotations/api/quotations.api";
import { Quotation } from "@/features/quotations/types/quotation.types";
import { listTasks } from "@/features/tasks/api/tasks.api";
import { Task } from "@/features/tasks/types/task.types";
import { getCustomer360, updateBusinessProfile } from "../api/customers.api";
import { BusinessType, Customer360 } from "../types/customer.types";
import CustomerPreferredProducts from "./CustomerPreferredProducts";
import CustomerDocuments from "./CustomerDocuments";
import CustomerNotes from "./CustomerNotes";
import CustomerComplaints from "./CustomerComplaints";

const SEGMENT_LABELS: Record<string, string> = {
  VIP: "VIP",
  AT_RISK: "At Risk",
  NEW: "New",
  REGULAR: "Regular",
  NO_ORDERS: "No Orders",
};

const BUSINESS_TYPE_LABELS: Record<BusinessType, string> = {
  CONTRACTOR: "Contractor",
  BUILDER: "Builder",
  DEALER: "Dealer",
  RETAILER: "Retailer",
  INDIVIDUAL: "Individual",
};

const QUOTATION_STATUS_STYLES: Record<string, string> = {
  DRAFT: "bg-ink-100 text-ink-600",
  SENT: "bg-blue-100 text-blue-700",
  VIEWED: "bg-purple-100 text-purple-700",
  ACCEPTED: "bg-green-100 text-green-700",
  REJECTED: "bg-red-100 text-red-700",
  EXPIRED: "bg-ink-100 text-ink-400",
};

interface CustomerProfilePageProps {
  /** "/admin" or "/manager" — links out to the matching quotations workspace. */
  base: string;
}

export default function CustomerProfilePage({ base }: CustomerProfilePageProps) {
  const params = useParams<{ id: string }>();
  const customerId = params.id;

  const [customer, setCustomer] = useState<Customer360 | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [managers, setManagers] = useState<StaffUser[]>([]);
  const [quotations, setQuotations] = useState<Quotation[] | null>(null);
  const [tasks, setTasks] = useState<Task[] | null>(null);

  // Business profile edit state
  const [companyName, setCompanyName] = useState("");
  const [gstin, setGstin] = useState("");
  const [businessType, setBusinessType] = useState<BusinessType | "">("");
  const [paymentTerms, setPaymentTerms] = useState("");
  const [assignedManagerId, setAssignedManagerId] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState<string | null>(null);
  const [profileSaved, setProfileSaved] = useState(false);

  useEffect(() => {
    getCustomer360(customerId)
      .then((res) => {
        const c = res.data.customer;
        setCustomer(c);
        setCompanyName(c.companyName ?? "");
        setGstin(c.gstin ?? "");
        setBusinessType(c.businessType ?? "");
        setPaymentTerms(c.paymentTerms ?? "");
        setAssignedManagerId(c.assignedManagerId ?? "");
      })
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load customer profile")
      )
      .finally(() => setLoading(false));

    listStaff()
      .then((res) => setManagers(res.data.users.filter((u) => u.isActive)))
      .catch(() => setManagers([]));

    listQuotations({ customerId, limit: 50 })
      .then((res) => setQuotations(res.data.items))
      .catch(() => setQuotations([]));

    listTasks({ customerId, limit: 50 })
      .then((res) => setTasks(res.data.tasks))
      .catch(() => setTasks([]));
  }, [customerId]);

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileError(null);
    setProfileSaved(false);
    try {
      const res = await updateBusinessProfile(customerId, {
        companyName: companyName || undefined,
        gstin: gstin || undefined,
        businessType: businessType || null,
        paymentTerms: paymentTerms || undefined,
        assignedManagerId: assignedManagerId || null,
      });
      setCustomer((prev) => (prev ? { ...prev, ...res.data.customer } : prev));
      setProfileSaved(true);
      setTimeout(() => setProfileSaved(false), 3000);
    } catch (err) {
      setProfileError(err instanceof ApiError ? err.message : "Could not save profile");
    } finally {
      setSavingProfile(false);
    }
  };

  if (loading) return <SpinnerBlock />;
  if (error || !customer) {
    return <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">{error}</p>;
  }

  return (
    <div className="space-y-6">
      {/* -------- Header -------- */}
      <Card className="rounded-2xl border border-ink-200 p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-ink-800">
              {customer.firstName} {customer.lastName}
            </h1>
            <p className="mt-1 text-sm text-ink-500">
              {[customer.email, customer.phone].filter(Boolean).join(" · ")}
            </p>
            <p className="mt-1 text-xs text-ink-400">
              Customer since {new Date(customer.customerSince).toLocaleDateString()}
            </p>
          </div>
          <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-medium text-blue-700">
            {SEGMENT_LABELS[customer.segment] ?? customer.segment}
          </span>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-4 sm:grid-cols-4">
          <div>
            <p className="text-xs text-ink-400">Orders</p>
            <p className="text-lg font-bold text-ink-800">{customer.totalOrders}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400">Lifetime Value</p>
            <p className="text-lg font-bold text-ink-800">{formatPrice(customer.totalSpend)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400">Avg Order Value</p>
            <p className="text-lg font-bold text-ink-800">{formatPrice(customer.avgOrderValue)}</p>
          </div>
          <div>
            <p className="text-xs text-ink-400">Last Order</p>
            <p className="text-lg font-bold text-ink-800">
              {customer.lastOrderAt ? new Date(customer.lastOrderAt).toLocaleDateString() : "—"}
            </p>
          </div>
        </div>
      </Card>

      {/* -------- Business profile -------- */}
      <Card className="rounded-2xl border border-ink-200 p-6">
        <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-400">
          <Building2 className="h-3.5 w-3.5" /> Business Customer Profile
        </p>
        <form onSubmit={handleSaveProfile} className="mt-3 grid gap-4 sm:grid-cols-2">
          <div className="space-y-1.5">
            <Label htmlFor="bp-company">Company Name</Label>
            <Input
              id="bp-company"
              value={companyName}
              onChange={(e) => setCompanyName(e.target.value)}
              className="h-10 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bp-gstin">GSTIN</Label>
            <Input
              id="bp-gstin"
              value={gstin}
              onChange={(e) => setGstin(e.target.value)}
              className="h-10 rounded-lg"
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bp-type">Business Type</Label>
            <select
              id="bp-type"
              value={businessType}
              onChange={(e) => setBusinessType(e.target.value as BusinessType | "")}
              className="h-10 w-full rounded-lg border border-ink-200 px-3 text-sm"
            >
              <option value="">Not set</option>
              {(Object.keys(BUSINESS_TYPE_LABELS) as BusinessType[]).map((t) => (
                <option key={t} value={t}>
                  {BUSINESS_TYPE_LABELS[t]}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="bp-terms">Payment Terms</Label>
            <Input
              id="bp-terms"
              value={paymentTerms}
              onChange={(e) => setPaymentTerms(e.target.value)}
              placeholder='e.g. "15 days credit"'
              className="h-10 rounded-lg"
            />
          </div>
          <div className="space-y-1.5 sm:col-span-2">
            <Label htmlFor="bp-manager">Assigned Sales Manager</Label>
            <select
              id="bp-manager"
              value={assignedManagerId}
              onChange={(e) => setAssignedManagerId(e.target.value)}
              className="h-10 w-full max-w-sm rounded-lg border border-ink-200 px-3 text-sm"
            >
              <option value="">Unassigned</option>
              {managers.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.firstName} {m.lastName} ({m.role === "ADMIN" ? "Admin" : "Manager"})
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2 flex items-center gap-3">
            <button
              type="submit"
              disabled={savingProfile}
              className="rounded-xl bg-brand-solid px-4 py-2 text-sm font-semibold text-white hover:bg-brand-solid-hover disabled:opacity-60"
            >
              {savingProfile ? "Saving..." : "Save Profile"}
            </button>
            {profileSaved && <span className="text-sm text-green-600">Saved.</span>}
            {profileError && <span className="text-sm text-destructive">{profileError}</span>}
          </div>
        </form>
      </Card>

      {/* -------- Preferred products / Documents -------- */}
      <div className="grid gap-6 sm:grid-cols-2">
        <CustomerPreferredProducts
          customerId={customerId}
          preferredProducts={customer.preferredProducts}
          onChange={(preferredProducts) => setCustomer({ ...customer, preferredProducts })}
        />
        <CustomerDocuments
          customerId={customerId}
          documents={customer.documents}
          onChange={(documents) => setCustomer({ ...customer, documents })}
        />
      </div>

      {/* -------- Orders / Quotations / Tasks / Reviews -------- */}
      <div className="grid gap-6 sm:grid-cols-2">
        <Card className="rounded-2xl border border-ink-200 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Orders</p>
          {customer.orders.length === 0 ? (
            <p className="mt-2 text-sm text-ink-400">No orders yet.</p>
          ) : (
            <ul className="mt-2 max-h-[220px] space-y-1.5 overflow-y-auto pr-1 sm:max-h-[340px]">
              {customer.orders.map((o) => (
                <li key={o.id} className="flex items-center justify-between text-sm">
                  <span className="text-ink-700">
                    {o.orderNumber} <span className="text-ink-400">· {o.status}</span>
                  </span>
                  <span className="flex items-center gap-2 text-ink-600">
                    {formatPrice(o.total)}
                    <span className="text-xs text-ink-400">{new Date(o.createdAt).toLocaleDateString()}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-5">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Quotations</p>
            <Link href={`${base}/crm/quotations`} className="text-xs text-brand hover:underline">
              Open Quotations →
            </Link>
          </div>
          {quotations === null ? (
            <p className="mt-2 text-sm text-ink-400">Loading...</p>
          ) : quotations.length === 0 ? (
            <p className="mt-2 text-sm text-ink-400">No quotations for this customer yet.</p>
          ) : (
            <ul className="mt-2 max-h-[220px] space-y-1.5 overflow-y-auto pr-1 sm:max-h-[340px]">
              {quotations.map((q) => (
                <li key={q.id} className="flex items-center justify-between text-sm">
                  <span className="text-ink-700">{q.quotationNumber}</span>
                  <span className="flex items-center gap-2">
                    <span
                      className={`rounded-full px-2 py-0.5 text-xs font-medium ${QUOTATION_STATUS_STYLES[q.status] ?? ""}`}
                    >
                      {q.status}
                    </span>
                    <span className="text-ink-600">{formatPrice(q.total)}</span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Tasks</p>
          {tasks === null ? (
            <p className="mt-2 text-sm text-ink-400">Loading...</p>
          ) : tasks.length === 0 ? (
            <p className="mt-2 text-sm text-ink-400">No follow-up tasks linked to this customer.</p>
          ) : (
            <ul className="mt-2 max-h-[220px] space-y-1.5 overflow-y-auto pr-1 sm:max-h-[340px]">
              {tasks.map((t) => (
                <li key={t.id} className="flex items-center justify-between text-sm">
                  <span className={t.status === "DONE" ? "text-ink-400 line-through" : "text-ink-700"}>
                    {t.title}
                  </span>
                  <span className="text-xs text-ink-400">{new Date(t.dueDate).toLocaleDateString()}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>

        <Card className="rounded-2xl border border-ink-200 p-5">
          <p className="text-xs font-medium uppercase tracking-wide text-ink-400">Reviews</p>
          {customer.reviews.length === 0 ? (
            <p className="mt-2 text-sm text-ink-400">No reviews submitted yet.</p>
          ) : (
            <ul className="mt-2 max-h-[220px] space-y-2 overflow-y-auto pr-1 sm:max-h-[340px]">
              {customer.reviews.map((r) => (
                <li key={r.id} className="text-sm text-ink-600">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star
                          key={i}
                          className={`h-3.5 w-3.5 ${
                            i < r.rating ? "fill-amber-400 text-amber-400" : "text-ink-200"
                          }`}
                        />
                      ))}
                    </span>
                    <span className="text-xs text-ink-400">{r.order.orderNumber}</span>
                  </div>
                  {r.comment && <p className="mt-0.5 text-ink-500">{r.comment}</p>}
                </li>
              ))}
            </ul>
          )}
        </Card>
      </div>

      {/* -------- Communication history / Complaints -------- */}
      <CustomerNotes
        customerId={customerId}
        notes={customer.notes}
        onChange={(notes) => setCustomer({ ...customer, notes })}
      />
      <CustomerComplaints
        customerId={customerId}
        orders={customer.orders}
        managers={managers}
        complaints={customer.complaints}
        onChange={(complaints) => setCustomer({ ...customer, complaints })}
      />
    </div>
  );
}
