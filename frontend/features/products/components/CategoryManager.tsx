"use client";

import { useEffect, useState } from "react";
import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { ApiError } from "@/lib/api";
import {
  createCategory,
  deleteCategory,
  listCategories,
  updateCategory,
} from "../api/products.api";
import { Category } from "../types/product.types";

export default function CategoryManager() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const refresh = () => {
    listCategories()
      .then((res) => setCategories(res.data.categories))
      .catch(() => setCategories([]));
  };

  useEffect(refresh, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await createCategory({ name, description: description || undefined });
      setName("");
      setDescription("");
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not create category");
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (category: Category) => {
    try {
      await updateCategory(category.id, { isActive: !category.isActive });
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update category");
    }
  };

  const handleDelete = async (category: Category) => {
    if (!confirm(`Delete "${category.name}"?`)) return;

    try {
      await deleteCategory(category.id);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete category");
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand">Categories</h1>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      <Card className="rounded-2xl border border-ink-200 p-6">
        <form onSubmit={handleCreate} className="flex flex-wrap items-end gap-3">
          <div className="flex-1 space-y-1">
            <label className="text-sm font-medium text-ink-700">Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>
          <div className="flex-1 space-y-1">
            <label className="text-sm font-medium text-ink-700">
              Description (optional)
            </label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="h-10 rounded-xl"
            />
          </div>
          <Button
            type="submit"
            disabled={submitting}
            className="h-10 rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
          >
            <Plus className="mr-1 h-4 w-4" /> Add
          </Button>
        </form>
      </Card>

      <div className="space-y-2">
        {categories.map((category) => (
          <Card
            key={category.id}
            // Card's own base is `flex flex-col` (see AttentionCards for the
            // same gotcha) — flex-row has to be explicit or this just stacks
            // and centers instead of splitting left/right. Stacks on mobile,
            // goes to a row at sm+, matching AbandonedCartsPanel's pattern.
            className="rounded-xl border border-ink-200 p-4 sm:flex-row sm:items-center sm:justify-between"
          >
            <div className="min-w-0">
              <p className="font-medium text-ink-800">{category.name}</p>
              {category.description && (
                <p className="text-sm text-ink-500">{category.description}</p>
              )}
            </div>
            <div className="mt-3 flex items-center gap-4 sm:mt-0">
              <label className="flex items-center gap-2 text-sm text-ink-500">
                <Checkbox
                  checked={category.isActive}
                  onCheckedChange={() => handleToggleActive(category)}
                />
                Active
              </label>
              <button
                onClick={() => handleDelete(category)}
                className="text-ink-400 hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Card>
        ))}
      </div>
    </div>
  );
}
