"use client";

import { useEffect, useState } from "react";
import { Plus, Search, Trash2, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { formatPrice } from "@/features/products/utils/format";
import { listCustomers } from "@/features/crm/api/crm.api";
import { CustomerSummary } from "@/features/crm/types/crm.types";
import { listLeads } from "@/features/leads/api/leads.api";
import { Lead } from "@/features/leads/types/lead.types";
import { createQuotation, updateQuotation } from "../api/quotations.api";
import { Quotation, QuotationInput, QuotationItemInput } from "../types/quotation.types";

interface QuotationFormProps {
  mode: "create" | "edit";
  quotation?: Quotation;
  onSaved: (quotation: Quotation) => void;
  onCancel: () => void;
}

interface ItemRow extends QuotationItemInput {
  key: number;
}

let rowKeySeq = 0;
const emptyRow = (): ItemRow => ({
  key: rowKeySeq++,
  productName: "",
  variantLabel: "",
  sku: "",
  quantity: 1,
  rate: 0,
  discountPercent: 0,
});

const lineTotal = (row: ItemRow) =>
  Math.round(row.quantity * row.rate * (1 - (row.discountPercent ?? 0) / 100) * 100) / 100;

const GST_RATE = 0.18;

/** "Existing customer" and "existing lead" both just prefill the contact
 *  fields below — everything on a quotation is a self-contained snapshot,
 *  so picking one doesn't lock the fields, and a brand-new prospect who
 *  isn't in the CRM yet can just be typed in directly. */
type ContactSource = "new" | "customer" | "lead";

export default function QuotationForm({ mode, quotation, onSaved, onCancel }: QuotationFormProps) {
  const [contactSource, setContactSource] = useState<ContactSource>(
    quotation?.customerId ? "customer" : quotation?.leadId ? "lead" : "new"
  );
  const [customerId, setCustomerId] = useState(quotation?.customerId ?? "");
  const [leadId, setLeadId] = useState(quotation?.leadId ?? "");
  const [pickerSearch, setPickerSearch] = useState("");
  const [customerResults, setCustomerResults] = useState<CustomerSummary[]>([]);
  const [leadResults, setLeadResults] = useState<Lead[]>([]);
  const [pickerLoading, setPickerLoading] = useState(false);

  const [customerName, setCustomerName] = useState(quotation?.customerName ?? "");
  const [companyName, setCompanyName] = useState(quotation?.companyName ?? "");
  const [contactPhone, setContactPhone] = useState(quotation?.contactPhone ?? "");
  const [contactEmail, setContactEmail] = useState(quotation?.contactEmail ?? "");
  const [gstin, setGstin] = useState(quotation?.gstin ?? "");

  const [shippingLine1, setShippingLine1] = useState(quotation?.shippingLine1 ?? "");
  const [shippingLine2, setShippingLine2] = useState(quotation?.shippingLine2 ?? "");
  const [shippingCity, setShippingCity] = useState(quotation?.shippingCity ?? "");
  const [shippingState, setShippingState] = useState(quotation?.shippingState ?? "");
  const [shippingPostalCode, setShippingPostalCode] = useState(
    quotation?.shippingPostalCode ?? ""
  );

  const [validUntil, setValidUntil] = useState(
    quotation?.validUntil ? quotation.validUntil.slice(0, 10) : ""
  );
  const [notes, setNotes] = useState(quotation?.notes ?? "");
  const [transportCharge, setTransportCharge] = useState(
    quotation?.transportCharge ? String(Number(quotation.transportCharge)) : "0"
  );

  const [items, setItems] = useState<ItemRow[]>(
    quotation && quotation.items.length > 0
      ? quotation.items.map((i) => ({
          key: rowKeySeq++,
          productName: i.productName,
          variantLabel: i.variantLabel ?? "",
          sku: i.sku ?? "",
          quantity: i.quantity,
          rate: Number(i.rate),
          discountPercent: i.discountPercent,
        }))
      : [emptyRow()]
  );

  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  // Debounced search across whichever picker is open.
  useEffect(() => {
    if (contactSource === "new") return;
    const term = pickerSearch.trim();
    if (term.length < 2) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setCustomerResults([]);
      setLeadResults([]);
      return;
    }
    const timeout = setTimeout(() => {
      setPickerLoading(true);
      const request =
        contactSource === "customer"
          ? listCustomers({ search: term, limit: 8 }).then((res) => setCustomerResults(res.data.items))
          : listLeads({ search: term, limit: 8 }).then((res) => setLeadResults(res.data.items));
      request.catch(() => undefined).finally(() => setPickerLoading(false));
    }, 300);
    return () => clearTimeout(timeout);
  }, [pickerSearch, contactSource]);

  const pickCustomer = (c: CustomerSummary) => {
    setCustomerId(c.id);
    setLeadId("");
    setCustomerName(`${c.firstName} ${c.lastName}`);
    setContactEmail(c.email);
    setContactPhone(c.phone ?? "");
    setPickerSearch("");
    setCustomerResults([]);
  };

  const pickLead = (l: Lead) => {
    setLeadId(l.id);
    setCustomerId("");
    setCustomerName(l.name);
    setCompanyName(l.companyName ?? "");
    setContactPhone(l.phone ?? "");
    setContactEmail(l.email ?? "");
    setPickerSearch("");
    setLeadResults([]);
  };

  const updateRow = (key: number, patch: Partial<ItemRow>) =>
    setItems((rows) => rows.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const removeRow = (key: number) =>
    setItems((rows) => (rows.length > 1 ? rows.filter((r) => r.key !== key) : rows));

  const subtotal = items.reduce((sum, r) => sum + lineTotal(r), 0);
  const transport = Number(transportCharge) || 0;
  const total = Math.round((subtotal + transport) * 100) / 100;
  const taxable = Math.round((total / (1 + GST_RATE)) * 100) / 100;
  const gstAmount = Math.round((total - taxable) * 100) / 100;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const validItems = items.filter((r) => r.productName.trim() && r.quantity > 0);
    if (validItems.length === 0) {
      setError("Add at least one item with a product name and quantity");
      return;
    }

    const payload: QuotationInput = {
      customerId: customerId || undefined,
      leadId: leadId || undefined,
      customerName,
      companyName: companyName || undefined,
      contactPhone: contactPhone || undefined,
      contactEmail: contactEmail || undefined,
      gstin: gstin || undefined,
      shippingLine1: shippingLine1 || undefined,
      shippingLine2: shippingLine2 || undefined,
      shippingCity: shippingCity || undefined,
      shippingState: shippingState || undefined,
      shippingPostalCode: shippingPostalCode || undefined,
      shippingCountry: "India",
      validUntil: validUntil ? new Date(validUntil).toISOString() : undefined,
      notes: notes || undefined,
      transportCharge: transport,
      items: validItems.map((r) => ({
        productName: r.productName.trim(),
        variantLabel: r.variantLabel || undefined,
        sku: r.sku || undefined,
        quantity: r.quantity,
        rate: r.rate,
        discountPercent: r.discountPercent ?? 0,
      })),
    };

    setSubmitting(true);
    try {
      const res =
        mode === "create"
          ? await createQuotation(payload)
          : await updateQuotation(quotation!.id, payload);
      onSaved(res.data.quotation);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save quotation");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">{error}</p>
      )}

      {/* -------- Who it's for -------- */}
      <div className="space-y-3">
        <Label>Quotation For</Label>
        <div className="flex gap-2">
          {(["new", "customer", "lead"] as ContactSource[]).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => {
                setContactSource(src);
                setPickerSearch("");
                if (src === "new") {
                  setCustomerId("");
                  setLeadId("");
                }
              }}
              className={`rounded-lg border px-3 py-1.5 text-sm font-medium ${
                contactSource === src
                  ? "border-brand bg-brand-solid/10 text-brand"
                  : "border-ink-200 text-ink-600 hover:bg-ink-50"
              }`}
            >
              {src === "new" ? "New contact" : src === "customer" ? "Existing customer" : "Existing lead"}
            </button>
          ))}
        </div>

        {contactSource !== "new" && (
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
            <Input
              value={pickerSearch}
              onChange={(e) => setPickerSearch(e.target.value)}
              placeholder={
                contactSource === "customer"
                  ? "Search customer by name or email..."
                  : "Search lead by name, phone, email or company..."
              }
              className="pl-9"
            />
            {(pickerLoading || customerResults.length > 0 || leadResults.length > 0) && (
              <div className="absolute z-10 mt-1 max-h-56 w-full overflow-y-auto rounded-lg border border-ink-200 bg-surface shadow-lg">
                {pickerLoading && <p className="px-3 py-2 text-sm text-ink-400">Searching...</p>}
                {contactSource === "customer" &&
                  customerResults.map((c) => (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => pickCustomer(c)}
                      className="flex w-full flex-col items-start px-3 py-2 text-left text-sm hover:bg-ink-50"
                    >
                      <span className="font-medium text-ink-800">
                        {c.firstName} {c.lastName}
                      </span>
                      <span className="text-xs text-ink-500">{c.email}</span>
                    </button>
                  ))}
                {contactSource === "lead" &&
                  leadResults.map((l) => (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => pickLead(l)}
                      className="flex w-full flex-col items-start px-3 py-2 text-left text-sm hover:bg-ink-50"
                    >
                      <span className="font-medium text-ink-800">{l.name}</span>
                      <span className="text-xs text-ink-500">
                        {[l.companyName, l.phone, l.email].filter(Boolean).join(" · ")}
                      </span>
                    </button>
                  ))}
              </div>
            )}
          </div>
        )}

        {(customerId || leadId) && (
          <p className="flex items-center gap-2 text-xs text-ink-500">
            Linked to {customerId ? "customer" : "lead"} account — contact fields below are prefilled
            and can still be edited for this quotation only.
            <button
              type="button"
              onClick={() => {
                setCustomerId("");
                setLeadId("");
              }}
              className="inline-flex items-center gap-0.5 text-brand hover:underline"
            >
              <X className="h-3 w-3" /> unlink
            </button>
          </p>
        )}
      </div>

      {/* -------- Contact details -------- */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="q-name">Customer Name</Label>
          <Input
            id="q-name"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-company">Company (optional)</Label>
          <Input
            id="q-company"
            value={companyName}
            onChange={(e) => setCompanyName(e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-phone">Phone</Label>
          <Input
            id="q-phone"
            value={contactPhone}
            onChange={(e) => setContactPhone(e.target.value)}
            placeholder="10-digit mobile number"
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-email">Email (for sending the quotation)</Label>
          <Input
            id="q-email"
            type="email"
            value={contactEmail}
            onChange={(e) => setContactEmail(e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-gstin">GSTIN (optional)</Label>
          <Input
            id="q-gstin"
            value={gstin}
            onChange={(e) => setGstin(e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-valid">Valid Until</Label>
          <Input
            id="q-valid"
            type="date"
            value={validUntil}
            onChange={(e) => setValidUntil(e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
      </div>

      {/* -------- Delivery address (needed later to convert to an order) -------- */}
      <div className="space-y-2">
        <Label>Delivery Address (optional — required only to convert this into an order)</Label>
        <div className="grid gap-3 sm:grid-cols-2">
          <Input
            value={shippingLine1}
            onChange={(e) => setShippingLine1(e.target.value)}
            placeholder="Address line 1"
            className="h-11 rounded-xl sm:col-span-2"
          />
          <Input
            value={shippingLine2}
            onChange={(e) => setShippingLine2(e.target.value)}
            placeholder="Address line 2 (optional)"
            className="h-11 rounded-xl sm:col-span-2"
          />
          <Input
            value={shippingCity}
            onChange={(e) => setShippingCity(e.target.value)}
            placeholder="City"
            className="h-11 rounded-xl"
          />
          <Input
            value={shippingState}
            onChange={(e) => setShippingState(e.target.value)}
            placeholder="State"
            className="h-11 rounded-xl"
          />
          <Input
            value={shippingPostalCode}
            onChange={(e) => setShippingPostalCode(e.target.value)}
            placeholder="Postal code"
            className="h-11 rounded-xl"
          />
        </div>
      </div>

      {/* -------- Line items -------- */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label>Items</Label>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setItems((rows) => [...rows, emptyRow()])}
          >
            <Plus className="mr-1 h-4 w-4" /> Add item
          </Button>
        </div>

        <div className="overflow-x-auto rounded-xl border border-ink-200">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr>
                <th className="px-3 py-2">Product</th>
                <th className="px-3 py-2">Size / SKU</th>
                <th className="w-20 px-3 py-2">Qty</th>
                <th className="w-28 px-3 py-2">Rate (₹)</th>
                <th className="w-24 px-3 py-2">Disc %</th>
                <th className="w-28 px-3 py-2">Amount</th>
                <th className="w-10 px-3 py-2" />
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row.key} className="border-t border-ink-100">
                  <td className="px-3 py-2">
                    <Input
                      value={row.productName}
                      onChange={(e) => updateRow(row.key, { productName: e.target.value })}
                      placeholder="Product / description"
                      className="h-9 rounded-lg"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <div className="flex gap-1">
                      <Input
                        value={row.variantLabel}
                        onChange={(e) => updateRow(row.key, { variantLabel: e.target.value })}
                        placeholder="e.g. 20 KG"
                        className="h-9 rounded-lg"
                      />
                      <Input
                        value={row.sku}
                        onChange={(e) => updateRow(row.key, { sku: e.target.value })}
                        placeholder="SKU"
                        className="h-9 rounded-lg"
                      />
                    </div>
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      min={1}
                      value={row.quantity}
                      onChange={(e) => updateRow(row.key, { quantity: Number(e.target.value) })}
                      className="h-9 rounded-lg"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      min={0}
                      step="0.01"
                      value={row.rate}
                      onChange={(e) => updateRow(row.key, { rate: Number(e.target.value) })}
                      className="h-9 rounded-lg"
                    />
                  </td>
                  <td className="px-3 py-2">
                    <Input
                      type="number"
                      min={0}
                      max={100}
                      value={row.discountPercent}
                      onChange={(e) =>
                        updateRow(row.key, { discountPercent: Number(e.target.value) })
                      }
                      className="h-9 rounded-lg"
                    />
                  </td>
                  <td className="whitespace-nowrap px-3 py-2 font-medium text-ink-800">
                    {formatPrice(lineTotal(row))}
                  </td>
                  <td className="px-3 py-2">
                    <button
                      type="button"
                      onClick={() => removeRow(row.key)}
                      className="text-ink-400 hover:text-destructive"
                      aria-label="Remove item"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* -------- Transport + notes -------- */}
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-2">
          <Label htmlFor="q-transport">Transportation / Delivery Charge (₹)</Label>
          <Input
            id="q-transport"
            type="number"
            min={0}
            step="0.01"
            value={transportCharge}
            onChange={(e) => setTransportCharge(e.target.value)}
            className="h-11 rounded-xl"
          />
        </div>
        <div className="space-y-2">
          <Label htmlFor="q-notes">Notes (optional)</Label>
          <Textarea id="q-notes" value={notes} onChange={(e) => setNotes(e.target.value)} rows={1} />
        </div>
      </div>

      {/* -------- Totals preview (server recomputes the authoritative figures on save) -------- */}
      <div className="ml-auto max-w-xs space-y-1.5 rounded-xl border border-ink-200 bg-ink-50 p-4 text-sm">
        <div className="flex justify-between text-ink-600">
          <span>Items Subtotal</span>
          <span>{formatPrice(subtotal)}</span>
        </div>
        {transport > 0 && (
          <div className="flex justify-between text-ink-600">
            <span>Transport / Delivery</span>
            <span>{formatPrice(transport)}</span>
          </div>
        )}
        <div className="flex justify-between text-ink-500">
          <span>Taxable Value</span>
          <span>{formatPrice(taxable)}</span>
        </div>
        <div className="flex justify-between text-ink-500">
          <span>GST (18%, included)</span>
          <span>{formatPrice(gstAmount)}</span>
        </div>
        <div className="flex justify-between border-t border-ink-200 pt-1.5 text-base font-bold text-ink-900">
          <span>Total</span>
          <span>{formatPrice(total)}</span>
        </div>
      </div>

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting} className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover">
          {submitting ? "Saving..." : mode === "create" ? "Save Draft" : "Save Changes"}
        </Button>
        <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
          Cancel
        </Button>
      </div>
    </form>
  );
}
