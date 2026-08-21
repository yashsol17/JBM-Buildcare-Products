"use client";

import { useRef, useState } from "react";
import { ExternalLink, FileText, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import Tooltip from "@/components/ui/tooltip";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { ApiError } from "@/lib/api";
import { removeDatasheet, uploadDatasheet } from "../api/products.api";
import { Product } from "../types/product.types";

interface DatasheetManagerProps {
  productId: string;
  datasheetUrl: string | null;
  onChange: (product: Product) => void;
}

export default function DatasheetManager({
  productId,
  datasheetUrl,
  onChange,
}: DatasheetManagerProps) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setError(null);
    setBusy(true);

    try {
      const res = await uploadDatasheet(productId, file);
      onChange(res.data.product);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Upload failed");
    } finally {
      setBusy(false);
      // Clear the input so re-picking the same file still fires onChange.
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const handleRemove = async () => {
    setError(null);
    setBusy(true);

    try {
      const res = await removeDatasheet(productId);
      onChange(res.data.product);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not remove the file");
    } finally {
      setBusy(false);
      setConfirmRemove(false);
    }
  };

  return (
    <div>
      <p className="text-sm text-slate-500">
        Upload the product&apos;s technical data sheet as a PDF. Once set, a
        download button appears on the product page for customers.
      </p>

      {error && (
        <p className="mt-3 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {datasheetUrl ? (
        <div className="mt-4 flex flex-wrap items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <FileText className="h-5 w-5 shrink-0 text-[#214B8F]" />
          <a
            href={datasheetUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-sm font-medium text-[#214B8F] hover:underline"
          >
            View current data sheet <ExternalLink className="h-3.5 w-3.5" />
          </a>

          <div className="ml-auto flex items-center gap-2">
            <Tooltip content="Upload a new PDF in place of this one">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg"
              >
                <Upload /> Replace
              </Button>
            </Tooltip>
            <Tooltip content="Remove the data sheet from this product">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={busy}
                onClick={() => setConfirmRemove(true)}
                className="rounded-lg border-destructive text-destructive hover:bg-destructive/10"
              >
                <Trash2 /> Remove
              </Button>
            </Tooltip>
          </div>
        </div>
      ) : (
        <div className="mt-4">
          <Tooltip content="Choose a PDF data sheet to upload">
            <Button
              type="button"
              variant="outline"
              disabled={busy}
              onClick={() => fileInputRef.current?.click()}
              className="rounded-xl"
            >
              <Upload className="mr-1 h-4 w-4" />
              {busy ? "Uploading..." : "Upload Data Sheet (PDF)"}
            </Button>
          </Tooltip>
          <p className="mt-2 text-xs text-slate-400">
            PDF only, up to 10 MB.
          </p>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="application/pdf"
        onChange={handleFile}
        className="hidden"
      />

      <ConfirmDialog
        open={confirmRemove}
        title="Remove this data sheet?"
        description="The PDF will be deleted and the download button will disappear from the product page."
        confirmLabel="Remove"
        destructive
        busy={busy}
        onConfirm={handleRemove}
        onCancel={() => setConfirmRemove(false)}
      />
    </div>
  );
}
