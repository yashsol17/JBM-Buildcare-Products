"use client";

import { useEffect, useState } from "react";
import { ShieldCheck, UserPlus } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ApiError } from "@/lib/api";
import { useAuth } from "@/features/auth/context/AuthContext";
import {
  ALL_PERMISSIONS,
  Permission,
} from "@/features/auth/types/auth.types";
import { useT } from "@/features/i18n/context/LanguageContext";
import { createStaff, listStaff, updateStaff } from "../api/staff.api";
import { StaffRole, StaffUser } from "../types/staff.types";
import { SpinnerBlock } from "@/components/ui/spinner";

const ROLE_STYLES: Record<StaffRole, string> = {
  ADMIN: "bg-blue-100 text-blue-700",
  MANAGER: "bg-purple-100 text-purple-700",
};

/**
 * What the Role dropdown offers when creating someone.
 *
 * CUSTOM is not a database role — the backend only knows ADMIN and MANAGER.
 * It is a shortcut in this form meaning "a Manager, but I will tick the exact
 * capabilities myself instead of taking the standard Manager set". Choosing it
 * creates a MANAGER row carrying only the ticked permissions, which is exactly
 * what the per-person checkboxes further down the page edit afterwards.
 */
type RoleChoice = StaffRole | "CUSTOM";

export default function StaffManager() {
  const t = useT();
  const { user: currentUser } = useAuth();

  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<RoleChoice>("MANAGER");
  const [customPermissions, setCustomPermissions] = useState<Permission[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const isCustom = role === "CUSTOM";
  // Guard the button rather than silently creating a manager who can do
  // nothing and then wondering why their dashboard is empty.
  const customIsEmpty = isCustom && customPermissions.length === 0;

  const toggleCustomPermission = (permission: Permission, granted: boolean) =>
    setCustomPermissions((prev) =>
      granted ? [...prev, permission] : prev.filter((p) => p !== permission)
    );

  const refresh = () => {
    listStaff()
      .then((res) => setStaff(res.data.users))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : t("staff.loadFailed"))
      )
      .finally(() => setLoading(false));
  };

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(refresh, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      const res = await createStaff({
        firstName,
        lastName,
        email,
        // CUSTOM is a UI-only choice; on the wire it is a MANAGER whose
        // permissions were picked explicitly rather than defaulted.
        role: isCustom ? "MANAGER" : role,
        ...(isCustom ? { permissions: customPermissions } : {}),
      });

      setSuccessMessage(
        t("staff.addedAs", {
          name: `${res.data.user.firstName} ${res.data.user.lastName}`,
          role: t(
            role === "ADMIN"
              ? "staff.roleAdmin"
              : role === "CUSTOM"
                ? "staff.roleCustom"
                : "staff.roleManager"
          ),
        })
      );
      setFirstName("");
      setLastName("");
      setEmail("");
      setRole("MANAGER");
      setCustomPermissions([]);
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("staff.addFailed"));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleActive = async (member: StaffUser) => {
    setError(null);
    try {
      await updateStaff(member.id, { isActive: !member.isActive });
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("staff.updateFailed"));
    }
  };

  const handleRoleChange = async (member: StaffUser, newRole: StaffRole) => {
    setError(null);
    try {
      await updateStaff(member.id, { role: newRole });
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("staff.updateFailed"));
    }
  };

  const handlePermissionToggle = async (
    member: StaffUser,
    permission: Permission,
    granted: boolean
  ) => {
    setError(null);

    const next = granted
      ? [...member.permissions, permission]
      : member.permissions.filter((p) => p !== permission);

    // Optimistic: the checkbox should respond instantly, and refresh() below
    // reconciles with whatever the server actually stored.
    setStaff((prev) =>
      prev.map((m) => (m.id === member.id ? { ...m, permissions: next } : m))
    );

    try {
      await updateStaff(member.id, { permissions: next });
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : t("staff.permissionsFailed"));
      refresh();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-brand">{t("staff.title")}</h1>

      {error && (
        <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
          {error}
        </p>
      )}
      {successMessage && (
        <p className="rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
          {successMessage}
        </p>
      )}

      <Card className="rounded-2xl border border-ink-200 p-6">
        <h2 className="mb-4 text-lg font-semibold text-ink-700">
          {t("staff.addHeading")}
        </h2>
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="firstName">{t("auth.firstName")}</Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="lastName">{t("auth.lastName")}</Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email">{t("auth.email")}</Label>
            <Input
              id="email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="role">{t("staff.role")}</Label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value as RoleChoice)}
              className="h-10 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
            >
              <option value="MANAGER">{t("staff.roleManager")}</option>
              <option value="ADMIN">{t("staff.roleAdmin")}</option>
              <option value="CUSTOM">{t("staff.roleCustom")}</option>
            </select>
          </div>

          {isCustom && (
            <div className="rounded-xl border border-brand/30 bg-brand-solid/[0.04] p-4 sm:col-span-2">
              <p className="flex items-center gap-2 text-sm font-semibold text-ink-800">
                <ShieldCheck className="h-4 w-4 text-brand" />
                {t("staff.customHeading")}
              </p>
              <p className="mt-1 text-xs text-ink-500">{t("staff.customHint")}</p>

              <div className="mt-3 grid gap-2 sm:grid-cols-2">
                {ALL_PERMISSIONS.map((permission) => (
                  <label
                    key={permission}
                    className="flex cursor-pointer items-start gap-2 rounded-lg bg-surface p-2 text-sm text-ink-700 hover:bg-ink-50"
                  >
                    <Checkbox
                      className="mt-0.5"
                      checked={customPermissions.includes(permission)}
                      onCheckedChange={(checked) =>
                        toggleCustomPermission(permission, Boolean(checked))
                      }
                    />
                    <span>
                      <span className="font-medium">{t(`perm.${permission}`)}</span>
                      <span className="block text-xs text-ink-500">
                        {t(`permHint.${permission}`)}
                      </span>
                    </span>
                  </label>
                ))}
              </div>

              {customIsEmpty && (
                <p className="mt-3 text-xs text-destructive">
                  {t("staff.customNoneSelected")}
                </p>
              )}
            </div>
          )}
          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={submitting || customIsEmpty}
              className="rounded-xl bg-brand-solid hover:bg-brand-solid-hover"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              {submitting ? t("staff.adding") : t("staff.addMember")}
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <SpinnerBlock />
      ) : (
        <div className="space-y-4">
          {staff.map((member) => {
            const isSelf = member.id === currentUser?.id;
            const isAdmin = member.role === "ADMIN";

            return (
              <Card
                key={member.id}
                className="rounded-2xl border border-ink-200 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-ink-800">
                      {member.firstName} {member.lastName}
                      {isSelf && (
                        <span className="ml-2 text-xs text-ink-400">({t("staff.you")})</span>
                      )}
                    </p>
                    <p className="text-sm text-ink-500">{member.email}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    {isSelf ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_STYLES[member.role]}`}
                      >
                        {t(
                          member.role === "ADMIN"
                            ? "staff.roleAdmin"
                            : "staff.roleManager"
                        )}
                      </span>
                    ) : (
                      <select
                        value={member.role}
                        onChange={(e) =>
                          handleRoleChange(member, e.target.value as StaffRole)
                        }
                        className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm"
                      >
                        <option value="MANAGER">{t("staff.roleManager")}</option>
                        <option value="ADMIN">{t("staff.roleAdmin")}</option>
                      </select>
                    )}

                    <label className="flex items-center gap-2 text-sm text-ink-600">
                      <Checkbox
                        checked={member.isActive}
                        disabled={isSelf}
                        onCheckedChange={() => handleToggleActive(member)}
                      />
                      {t("staff.active")}
                    </label>
                  </div>
                </div>

                <div className="mt-4 border-t border-ink-100 pt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-ink-400">
                    {t("staff.permissions")}
                  </p>

                  {isAdmin ? (
                    <p className="mt-2 text-sm text-ink-500">
                      {t("staff.adminAlwaysFull")}
                    </p>
                  ) : (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {ALL_PERMISSIONS.map((permission) => (
                        <label
                          key={permission}
                          className="flex cursor-pointer items-start gap-2 rounded-lg p-2 text-sm text-ink-700 hover:bg-ink-50"
                        >
                          <Checkbox
                            className="mt-0.5"
                            checked={member.permissions.includes(permission)}
                            onCheckedChange={(checked) =>
                              handlePermissionToggle(
                                member,
                                permission,
                                Boolean(checked)
                              )
                            }
                          />
                          <span>
                            <span className="font-medium">
                              {t(`perm.${permission}`)}
                            </span>
                            <span className="block text-xs text-ink-500">
                              {t(`permHint.${permission}`)}
                            </span>
                          </span>
                        </label>
                      ))}
                    </div>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
