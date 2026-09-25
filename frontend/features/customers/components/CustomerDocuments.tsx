"use client";

import { useRef, useState } from "react";
import { FileText, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ApiError } from "@/lib/api";
import { addCustomerDocument, removeCustomerDocument } from "../api/customers.api";
import { CustomerDocument } from "../types/customer.types";

interface Props {
  customerId: string;
  documents: CustomerDocument[];
  onChange: (documents: CustomerDocument[]) => void;
}

export default function CustomerDocuments({ customerId, documents, onChange }: Props) {
  const [label, setLabel] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChosen = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    if (!label.trim()) {
      setError("Give the document a label first (e.g. \"GST Certificate\")");
      return;
    }

    setUploading(true);
    setError(null);
    try {
      const res = await addCustomerDocument(customerId, file, label.trim());
      onChange([res.data.document, ...documents]);
      setLabel("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not upload document");
    } finally {
      setUploading(false);
    }
  };

  const handleDelete = async (documentId: string) => {
    if (!confirm("Delete this document? This cannot be undone.")) return;
    try {
      await removeCustomerDocument(customerId, documentId);
      onChange(documents.filter((d) => d.id !== documentId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete document");
    }
  };

  return (
    <Card className="rounded-2xl border border-ink-200 p-5">
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-400">
        <FileText className="h-3.5 w-3.5" /> Documents
      </p>

      {documents.length === 0 ? (
        <p className="mt-2 text-sm text-ink-400">No documents on file yet.</p>
      ) : (
        <ul className="mt-2 max-h-[220px] space-y-2 overflow-y-auto pr-1 sm:max-h-[320px]">
          {documents.map((d) => (
            <li
              key={d.id}
              className="flex items-center justify-between rounded-lg border border-ink-100 px-3 py-2 text-sm"
            >
              <a href={d.url} target="_blank" rel="noopener noreferrer" className="text-brand hover:underline">
                {d.label}
              </a>
              <div className="flex items-center gap-3 text-xs text-ink-400">
                <span>
                  {d.uploadedBy ? `${d.uploadedBy.firstName} ${d.uploadedBy.lastName}` : "—"} ·{" "}
                  {new Date(d.createdAt).toLocaleDateString()}
                </span>
                <button
                  type="button"
                  onClick={() => handleDelete(d.id)}
                  aria-label={`Delete ${d.label}`}
                  className="text-ink-400 hover:text-destructive"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <div className="mt-3 flex flex-col gap-2 sm:flex-row">
        <Input
          value={label}
          onChange={(e) => setLabel(e.target.value)}
          placeholder='Label, e.g. "GST Certificate"'
          className="h-10 flex-1 rounded-lg"
        />
        <Button
          type="button"
          variant="outline"
          disabled={uploading}
          onClick={() => fileInputRef.current?.click()}
          className="rounded-lg"
        >
          <Upload className="mr-1.5 h-4 w-4" /> {uploading ? "Uploading..." : "Upload"}
        </Button>
        <input
          ref={fileInputRef}
          type="file"
          accept="application/pdf,image/jpeg,image/png,image/webp"
          onChange={handleFileChosen}
          className="hidden"
        />
      </div>
      <p className="mt-1 text-xs text-ink-400">PDF, JPEG, PNG or WEBP, up to 10 MB.</p>

      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}
    </Card>
  );
}
