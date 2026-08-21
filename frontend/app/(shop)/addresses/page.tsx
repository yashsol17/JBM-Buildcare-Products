"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Pencil, Plus, Star, Trash2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Tooltip from "@/components/ui/tooltip";
import ConfirmDialog from "@/components/ui/confirm-dialog";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  createAddress,
  deleteAddress,
  listAddresses,
  updateAddress,
} from "@/features/addresses/api/addresses.api";
import { Address } from "@/features/addresses/types/address.types";
import AddressForm, {
  AddressFormData,
} from "@/features/addresses/components/AddressForm";
import { ApiError } from "@/lib/api";

export default function AddressesPage() {
  const { user, loading: authLoading } = useAuth();
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const refresh = () => {
    setLoading(true);
    listAddresses()
      .then((res) => setAddresses(res.data.addresses))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load addresses")
      )
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    if (!user) return;
    // Intentional fetch-on-mount/user-change; refresh's own setState calls
    // happen after its internal await, not synchronously here.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    refresh();
  }, [user]);

  const handleCreate = async (data: AddressFormData) => {
    setError(null);
    try {
      await createAddress(data);
      setAdding(false);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save address");
    }
  };

  const handleUpdate = async (id: string, data: AddressFormData) => {
    setError(null);
    try {
      await updateAddress(id, data);
      setEditingId(null);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update address");
    }
  };

  const handleDelete = async (id: string) => {
    setError(null);
    setBusyId(id);
    try {
      await deleteAddress(id);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not delete address");
    } finally {
      setBusyId(null);
      setConfirmDeleteId(null);
    }
  };

  const handleSetDefault = async (id: string) => {
    setError(null);
    setBusyId(id);
    try {
      await updateAddress(id, { isDefault: true });
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not set default address");
    } finally {
      setBusyId(null);
    }
  };

  if (authLoading || (user && loading)) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center text-slate-400">
        Loading...
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-slate-500">
          <Link href="/login?next=/addresses" className="font-semibold text-[#214B8F]">
            Sign in
          </Link>{" "}
          to manage your addresses.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-[#214B8F]">My Addresses</h1>
        {!adding && (
          <Button
            onClick={() => setAdding(true)}
            className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
          >
            <Plus className="mr-1 h-4 w-4" /> Add New Address
          </Button>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {adding && (
        <Card className="mt-6 rounded-2xl border border-slate-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-slate-700">New Address</h2>
          <AddressForm
            submitLabel="Save Address"
            showDefaultOption
            onCancel={() => setAdding(false)}
            onSubmit={handleCreate}
          />
        </Card>
      )}

      <div className="mt-6 space-y-4">
        {addresses.length === 0 && !adding ? (
          <p className="text-center text-slate-400">
            You haven&apos;t saved any addresses yet.
          </p>
        ) : (
          addresses.map((addr) =>
            editingId === addr.id ? (
              <Card key={addr.id} className="rounded-2xl border border-slate-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-slate-700">
                  Edit Address
                </h2>
                <AddressForm
                  address={addr}
                  submitLabel="Save Changes"
                  showDefaultOption
                  onCancel={() => setEditingId(null)}
                  onSubmit={(data) => handleUpdate(addr.id, data)}
                />
              </Card>
            ) : (
              <Card
                key={addr.id}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div>
                  <p className="flex items-center gap-2 font-medium text-slate-800">
                    {addr.fullName}
                    {addr.isDefault && (
                      <span className="rounded-full bg-[#eff4fb] px-2 py-0.5 text-xs font-medium text-[#214B8F]">
                        Default
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state}{" "}
                    {addr.postalCode}
                  </p>
                  <p className="text-sm text-slate-500">{addr.phone}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  {!addr.isDefault && (
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={busyId === addr.id}
                      onClick={() => handleSetDefault(addr.id)}
                      className="rounded-xl"
                    >
                      <Star className="mr-1 h-3.5 w-3.5" /> Set Default
                    </Button>
                  )}
                  <Tooltip content="Edit address">
                    <button
                      onClick={() => setEditingId(addr.id)}
                      className="text-slate-400 hover:text-[#214B8F]"
                      aria-label="Edit address"
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </Tooltip>
                  <Tooltip content="Delete address">
                    <button
                      disabled={busyId === addr.id}
                      onClick={() => setConfirmDeleteId(addr.id)}
                      className="text-slate-400 hover:text-destructive disabled:opacity-50"
                      aria-label="Delete address"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </Tooltip>
                </div>
              </Card>
            )
          )
        )}
      </div>

      <ConfirmDialog
        open={confirmDeleteId !== null}
        title="Delete this address?"
        description="This can't be undone. Any orders already placed with it are unaffected."
        confirmLabel="Delete"
        destructive
        busy={busyId === confirmDeleteId}
        onConfirm={() => confirmDeleteId && handleDelete(confirmDeleteId)}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </main>
  );
}
