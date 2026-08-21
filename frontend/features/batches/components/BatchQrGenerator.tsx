"use client";

import { useState } from "react";
import jsPDF from "jspdf";
import { Download, QrCode } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import Tooltip from "@/components/ui/tooltip";
import { ApiError } from "@/lib/api";
import { createBatch } from "../api/batches.api";
import { ProductBatch } from "../types/batch.types";
import { renderBatchLabel } from "../utils/renderLabel";

export default function BatchQrGenerator() {
  const [batchNumber, setBatchNumber] = useState("");
  const [manufacturingDate, setManufacturingDate] = useState("");
  const [expiryDate, setExpiryDate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [batch, setBatch] = useState<ProductBatch | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);

  const validBatchNumber = batchNumber.trim() !== "";
  const validDates =
    manufacturingDate !== "" &&
    expiryDate !== "" &&
    new Date(expiryDate) > new Date(manufacturingDate);
  const canSubmit = validBatchNumber && validDates;

  // Explains what's still missing while the button is disabled — that's the
  // moment someone hovers it asking why they can't click.
  const generateHint = !validBatchNumber
    ? "Enter a batch number first"
    : manufacturingDate === "" || expiryDate === ""
      ? "Enter both the manufacturing and expiry dates"
      : !validDates
        ? "Expiry date must be after the manufacturing date"
        : "Create a scannable QR label for this batch";

  const handleGenerate = async () => {
    if (!validBatchNumber) {
      setError("Batch number is required");
      return;
    }
    if (manufacturingDate === "" || expiryDate === "") {
      setError("Manufacturing date and expiry date are required");
      return;
    }
    if (!validDates) {
      setError("Expiry date must be after the manufacturing date");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const res = await createBatch({
        batchNumber: batchNumber.trim(),
        manufacturingDate,
        expiryDate,
      });
      const newBatch = res.data.batch;
      const canvas = await renderBatchLabel(newBatch);
      setBatch(newBatch);
      setPreviewUrl(canvas.toDataURL("image/png"));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not generate QR");
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setBatch(null);
    setPreviewUrl(null);
    setBatchNumber("");
    setManufacturingDate("");
    setExpiryDate("");
    setError(null);
  };

  const handleDownloadJpg = async () => {
    if (!batch) return;
    const canvas = await renderBatchLabel(batch);
    const link = document.createElement("a");
    link.href = canvas.toDataURL("image/jpeg", 0.95);
    link.download = `batch-${batch.batchNumber}.jpg`;
    link.click();
  };

  const handleDownloadPdf = async () => {
    if (!batch) return;
    const canvas = await renderBatchLabel(batch);
    const pdf = new jsPDF({
      unit: "px",
      format: [canvas.width, canvas.height],
    });
    pdf.addImage(
      canvas.toDataURL("image/jpeg", 0.95),
      "JPEG",
      0,
      0,
      canvas.width,
      canvas.height
    );
    pdf.save(`batch-${batch.batchNumber}.pdf`);
  };

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-700">
        <QrCode className="h-5 w-5 text-[#214B8F]" /> Batch QR Generator
      </h2>
      <p className="mt-1 text-sm text-slate-500">
        JBM Buildcare Products — generate a printable, scannable QR label for a
        batch. Anyone who scans it sees the batch number, manufacturing date,
        and expiry date.
      </p>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {!batch ? (
        <div className="mt-4 max-w-sm space-y-3">
          <div>
            <label className="text-xs font-medium text-slate-500">
              Batch number
            </label>
            <Input
              value={batchNumber}
              onChange={(e) => setBatchNumber(e.target.value)}
              placeholder="e.g. B-2026-0142"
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
              <label className="text-xs font-medium text-slate-500">
                Expiry date
              </label>
              <Input
                type="date"
                value={expiryDate}
                onChange={(e) => setExpiryDate(e.target.value)}
                className="mt-1 h-10 rounded-lg"
              />
            </div>
          </div>

          {/* The span keeps the hover target alive while the button inside is
              disabled — a disabled button has pointer-events: none, so the
              tooltip would never open on the control itself. */}
          <Tooltip content={generateHint}>
            <span className="inline-flex">
              <Button
                type="button"
                disabled={!canSubmit || submitting}
                onClick={handleGenerate}
                className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
              >
                {submitting ? "Generating..." : "Generate QR"}
              </Button>
            </span>
          </Tooltip>
        </div>
      ) : (
        <div className="mt-4 flex flex-col items-start gap-4 sm:flex-row">
          {previewUrl && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={previewUrl}
              alt={`QR label for batch ${batch.batchNumber}`}
              className="w-56 rounded-lg border border-slate-200"
            />
          )}
          <div className="space-y-3">
            <div className="text-sm text-slate-600">
              <p className="font-medium text-slate-800">
                Batch {batch.batchNumber}
              </p>
              <p>
                Mfg: {new Date(batch.manufacturingDate).toLocaleDateString()} ·
                Exp: {new Date(batch.expiryDate).toLocaleDateString()}
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Tooltip content="Save the label as a PDF, ready to print">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDownloadPdf}
                  className="rounded-xl"
                >
                  <Download className="mr-1 h-4 w-4" /> Download QR (PDF)
                </Button>
              </Tooltip>
              <Tooltip content="Save the label as a JPG image">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDownloadJpg}
                  className="rounded-xl"
                >
                  <Download className="mr-1 h-4 w-4" /> Download QR (JPG)
                </Button>
              </Tooltip>
              <Tooltip content="Clear the form and start a new batch">
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleReset}
                  className="rounded-xl"
                >
                  Generate another
                </Button>
              </Tooltip>
            </div>
          </div>
        </div>
      )}
    </Card>
  );
}
