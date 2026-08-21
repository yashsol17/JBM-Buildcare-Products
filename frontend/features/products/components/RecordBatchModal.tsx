"use client";

import { useState } from "react";
import { X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Tooltip from "@/components/ui/tooltip";
import { ApiError } from "@/lib/api";
import { updateVariant } from "../api/products.api";
import { InventoryVariant } from "../types/product.types";
import { formatVariantLabel } from "../utils/format";

interface RecordBatchModalProps {
  variant: InventoryVariant;
  onClose: () => void;
  onSaved: (variant: { id: string; stock: number }) => void;
}

export default function RecordBatchModal({
  variant,
  onClose,
  onSaved,
}: RecordBatchModalProps) {
  const [quantityAdded, setQuantityAdded] = useState("");
  const [batchNumber, setBatchNumber] = useState("");
  const [manufacturingDate, setManufacturingDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [managerName, setManagerName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const qty = Number(quantityAdded);
  const validQty =
    quantityAdded.trim() !== "" && Number.isInteger(qty) && qty > 0;
  const validManagerName = managerName.trim() !== "";
  const newTotal = validQty ? variant.stock + qty : null;

  // Explains what's still missing while the button is disabled — that's the
  // moment someone hovers it asking why they can't click.
  const saveHint = !validQty
    ? "Enter how many units are being added"
    : !validManagerName
      ? "Enter the manager's name to save"
      : "Add this quantity to stock and save the batch details";

  const handleSubmit = async () => {
    if (!validQty) {
      setError("Enter a whole number greater than 0");
      return;
    }
    if (!validManagerName) {
      setError("Manager name is required");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await updateVariant(variant.productId, variant.id, {
        stock: variant.stock + qty,
        batchNumber: batchNumber.trim() || undefined,
        manufacturingDate: manufacturingDate || undefined,
        expiryDate: expiryDate || undefined,
        managerName: managerName.trim(),
      });
      onSaved(res.data.variant);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not record batch");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-batch-title"
        className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <h2 id="record-batch-title" className="text-lg font-semibold text-slate-800">
              Record a new batch
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {variant.product.name} · {formatVariantLabel(variant.unit, variant.value)}
            </p>
          </div>
          <Tooltip content="Close without saving">
            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="text-slate-400 hover:text-slate-600"
            >
              <X className="h-5 w-5" />
            </button>
          </Tooltip>
        </div>

        <div className="mt-4 space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-500">Quantity added</label>
            <Input
              type="number"
              min={1}
              value={quantityAdded}
              onChange={(e) => setQuantityAdded(e.target.value)}
              placeholder="e.g. 50"
              className="mt-1 h-10 rounded-lg"
              autoFocus
            />
            {newTotal !== null && (
              <p className="mt-1 text-xs text-slate-400">New stock total: {newTotal}</p>
            )}
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500">Batch number</label>
            <Input
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              placeholder="Optional"
              className="mt-1 h-10 rounded-lg"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-slate-500">
                Manufacturing date
              </label>
              <Input
                type="date"
                value={manufacturingDate}
                onChange={(e) => setManufacturingDate(e.target.value)}
                className="mt-1 h-10 rounded-lg"
              />
            </div>
            <div>
              <label className="text-xs font-medium text-slate-500">Expiry date</label>
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="mt-1 h-10 rounded-lg"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-slate-500">
              Manager name <span className="text-destructive">*</span>
            </label>
            <Input
              value={managerName}
              onChange={(e) => setManagerName(e.target.value)}
              placeholder="e.g. Rohan Sharma"
              className="mt-1 h-10 rounded-lg"
            />
          </div>
        </div>

        {error && (
          <p className="mt-3 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}

        <div className="mt-5 flex gap-3">
          {/* The span keeps the hover target alive while the button inside is
              disabled — a disabled button has pointer-events: none, so the
              tooltip would never open on the control itself. */}
          <Tooltip content={saveHint}>
            <span className="inline-flex">
              <Button
                type="button"
                disabled={!validQty || !validManagerName || submitting}
                onClick={handleSubmit}
                className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
              >
                {submitting ? "Saving..." : "Save Batch"}
              </Button>
            </span>
          </Tooltip>
          <Tooltip content="Discard this entry — stock stays unchanged">
            <Button
              type="button"
              variant="outline"
              onClick={onClose}
              className="rounded-xl"
            >
              Cancel
            </Button>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}
