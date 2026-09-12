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
import { SpinnerBlock } from "@/components/ui/spinner";
import AddressForm, {
  AddressFormData,
} from "@/features/addresses/components/AddressForm";
import { ApiError } from "@/lib/api";
import { useT } from "@/features/i18n/context/LanguageContext";

export default function AddressesPage() {
  const t = useT();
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
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <SpinnerBlock />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 text-center">
        <p className="text-ink-500">
          <Link href="/login?next=/addresses" className="font-semibold text-brand">
            {t("nav.signIn")}
          </Link>{" "}
          {t("profile.signInToManage")}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-3xl px-4 py-10">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-brand">{t("profile.addresses")}</h1>
        {!adding && (
          <Button
            onClick={() => setAdding(true)}
            className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
          >
            <Plus className="mr-1 h-4 w-4" /> {t("profile.addAddress")}
          </Button>
        )}
      </div>

      {error && (
        <p className="mt-4 rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}

      {adding && (
        <Card className="mt-6 rounded-2xl border border-ink-200 p-6">
          <h2 className="mb-4 text-lg font-semibold text-ink-700">{t("profile.newAddress")}</h2>
          <AddressForm
            submitLabel={t("profile.saveAddress")}
            showDefaultOption
            onCancel={() => setAdding(false)}
            onSubmit={handleCreate}
          />
        </Card>
      )}

      <div className="mt-6 space-y-4">
        {addresses.length === 0 && !adding ? (
          <p className="text-center text-ink-400">
            {t("profile.noAddresses")}
          </p>
        ) : (
          addresses.map((addr) =>
            editingId === addr.id ? (
              <Card key={addr.id} className="rounded-2xl border border-ink-200 p-6">
                <h2 className="mb-4 text-lg font-semibold text-ink-700">
                  {t("profile.editAddress")}
                </h2>
                <AddressForm
                  address={addr}
                  submitLabel={t("common.save")}
                  showDefaultOption
                  onCancel={() => setEditingId(null)}
                  onSubmit={(data) => handleUpdate(addr.id, data)}
                />
              </Card>
            ) : (
              <Card
                key={addr.id}
                className="flex flex-col gap-3 rounded-2xl border border-ink-200 p-5 sm:flex-row sm:items-start sm:justify-between"
              >
                <div>
                  <p className="flex items-center gap-2 font-medium text-ink-800">
                    {addr.fullName}
                    {addr.isDefault && (
                      <span className="rounded-full bg-brand-subtle px-2 py-0.5 text-xs font-medium text-brand">
                        {t("profile.default")}
                      </span>
                    )}
                  </p>
                  <p className="mt-1 text-sm text-ink-500">
                    {addr.line1}
                    {addr.line2 ? `, ${addr.line2}` : ""}, {addr.city}, {addr.state}{" "}
                    {addr.postalCode}
                  </p>
                  <p className="text-sm text-ink-500">{addr.phone}</p>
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
                      <Star className="mr-1 h-3.5 w-3.5" /> {t("profile.setDefault")}
                    </Button>
                  )}
                  <Tooltip content={t("profile.editAddress")}>
                    <button
                      onClick={() => setEditingId(addr.id)}
                      className="text-ink-400 hover:text-brand"
                      aria-label={t("profile.editAddress")}
                    >
                      <Pencil className="h-4 w-4" />
                    </button>
                  </Tooltip>
                  <Tooltip content={t("profile.deleteAddress")}>
                    <button
                      disabled={busyId === addr.id}
                      onClick={() => setConfirmDeleteId(addr.id)}
                      className="text-ink-400 hover:text-destructive disabled:opacity-50"
                      aria-label={t("profile.deleteAddress")}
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
        title={t("profile.deleteConfirmTitle")}
        description={t("profile.deleteConfirmBody")}
        confirmLabel={t("common.delete")}
        destructive
        busy={busyId === confirmDeleteId}
        onConfirm={() => confirmDeleteId && handleDelete(confirmDeleteId)}
        onCancel={() => setConfirmDeleteId(null)}
      />
    </main>
  );
}
