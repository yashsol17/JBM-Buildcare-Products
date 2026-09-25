"use client";

import { useState } from "react";
import { MessageSquare, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/features/auth/context/AuthContext";
import { addCustomerNote, removeCustomerNote } from "../api/customers.api";
import { CustomerNote } from "../types/customer.types";

interface Props {
  customerId: string;
  notes: CustomerNote[];
  onChange: (notes: CustomerNote[]) => void;
}

/** The "Communication history" — a free-form log of calls, visits and
 *  conversations, alongside the automatic CRM activity log elsewhere. */
export default function CustomerNotes({ customerId, notes, onChange }: Props) {
  const { user } = useAuth();
  const [text, setText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async () => {
    if (!text.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await addCustomerNote(customerId, text.trim());
      onChange([res.data.note, ...notes]);
      setText("");
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add note");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (noteId: string) => {
    try {
      await removeCustomerNote(customerId, noteId);
      onChange(notes.filter((n) => n.id !== noteId));
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete note");
    }
  };

  return (
    <Card className="rounded-2xl border border-ink-200 p-5">
      <p className="flex items-center gap-2 text-xs font-medium uppercase tracking-wide text-ink-400">
        <MessageSquare className="h-3.5 w-3.5" /> Communication History
      </p>

      <div className="mt-3 flex gap-2">
        <Textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Log a call, visit or conversation..."
          rows={2}
          className="flex-1"
        />
        <Button
          type="button"
          onClick={handleAdd}
          disabled={submitting || !text.trim()}
          className="h-auto rounded-lg bg-brand-solid hover:bg-brand-solid-hover"
        >
          Add
        </Button>
      </div>
      {error && <p className="mt-2 text-sm text-destructive">{error}</p>}

      {notes.length === 0 ? (
        <p className="mt-3 text-sm text-ink-400">No calls or visits logged yet.</p>
      ) : (
        <ul className="mt-3 max-h-[260px] space-y-3 overflow-y-auto pr-1 sm:max-h-[400px]">
          {notes.map((n) => (
            <li key={n.id} className="border-t border-ink-100 pt-3 first:border-t-0 first:pt-0">
              <div className="flex items-start justify-between gap-3">
                <p className="whitespace-pre-wrap text-sm text-ink-700">{n.note}</p>
                {(n.author.id === user?.id || user?.role === "ADMIN") && (
                  <button
                    type="button"
                    onClick={() => handleDelete(n.id)}
                    aria-label="Delete note"
                    className="shrink-0 text-ink-400 hover:text-destructive"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-xs text-ink-400">
                {n.author.firstName} {n.author.lastName} · {new Date(n.createdAt).toLocaleString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
