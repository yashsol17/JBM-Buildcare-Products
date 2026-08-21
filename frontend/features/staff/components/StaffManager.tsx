"use client";

import { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";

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
  PERMISSION_DESCRIPTIONS,
  PERMISSION_LABELS,
} from "@/features/auth/types/auth.types";
import { createStaff, listStaff, updateStaff } from "../api/staff.api";
import { StaffRole, StaffUser } from "../types/staff.types";

const ROLE_STYLES: Record<StaffRole, string> = {
  ADMIN: "bg-blue-100 text-blue-700",
  MANAGER: "bg-purple-100 text-purple-700",
};

export default function StaffManager() {
  const { user: currentUser } = useAuth();

  const [staff, setStaff] = useState<StaffUser[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<StaffRole>("MANAGER");
  const [submitting, setSubmitting] = useState(false);

  const refresh = () => {
    listStaff()
      .then((res) => setStaff(res.data.users))
      .catch((err) =>
        setError(err instanceof ApiError ? err.message : "Failed to load staff")
      )
      .finally(() => setLoading(false));
  };

  useEffect(refresh, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccessMessage(null);
    setSubmitting(true);

    try {
      const res = await createStaff({ firstName, lastName, email, role });
      setSuccessMessage(
        `${res.data.user.firstName} ${res.data.user.lastName} added as ${role}. They'll get an email to set their password.`
      );
      setFirstName("");
      setLastName("");
      setEmail("");
      setRole("MANAGER");
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not add staff member");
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
      setError(err instanceof ApiError ? err.message : "Could not update staff member");
    }
  };

  const handleRoleChange = async (member: StaffUser, newRole: StaffRole) => {
    setError(null);
    try {
      await updateStaff(member.id, { role: newRole });
      refresh();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not update staff member");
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
      setError(err instanceof ApiError ? err.message : "Could not update permissions");
      refresh();
    }
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold text-[#214B8F]">Staff</h1>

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

      <Card className="rounded-2xl border border-slate-200 p-6">
        <h2 className="mb-4 text-lg font-semibold text-slate-700">
          Add Admin or Manager
        </h2>
        <form onSubmit={handleCreate} className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-1">
            <Label htmlFor="firstName">First Name</Label>
            <Input
              id="firstName"
              value={firstName}
              onChange={(e) => setFirstName(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              required
              className="h-10 rounded-xl"
            />
          </div>
          <div className="space-y-1">
            <Label htmlFor="email">Email</Label>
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
            <Label htmlFor="role">Role</Label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value as StaffRole)}
              className="h-10 w-full rounded-xl border border-input bg-transparent px-3 text-sm"
            >
              <option value="MANAGER">Manager</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <Button
              type="submit"
              disabled={submitting}
              className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
            >
              <UserPlus className="mr-2 h-4 w-4" />
              {submitting ? "Adding..." : "Add Staff Member"}
            </Button>
          </div>
        </form>
      </Card>

      {loading ? (
        <p className="text-slate-400">Loading...</p>
      ) : (
        <div className="space-y-4">
          {staff.map((member) => {
            const isSelf = member.id === currentUser?.id;
            const isAdmin = member.role === "ADMIN";

            return (
              <Card
                key={member.id}
                className="rounded-2xl border border-slate-200 p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="font-medium text-slate-800">
                      {member.firstName} {member.lastName}
                      {isSelf && (
                        <span className="ml-2 text-xs text-slate-400">(you)</span>
                      )}
                    </p>
                    <p className="text-sm text-slate-500">{member.email}</p>
                  </div>

                  <div className="flex items-center gap-4">
                    {isSelf ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${ROLE_STYLES[member.role]}`}
                      >
                        {member.role}
                      </span>
                    ) : (
                      <select
                        value={member.role}
                        onChange={(e) =>
                          handleRoleChange(member, e.target.value as StaffRole)
                        }
                        className="h-9 rounded-lg border border-input bg-transparent px-2 text-sm"
                      >
                        <option value="MANAGER">MANAGER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    )}

                    <label className="flex items-center gap-2 text-sm text-slate-600">
                      <Checkbox
                        checked={member.isActive}
                        disabled={isSelf}
                        onCheckedChange={() => handleToggleActive(member)}
                      />
                      Active
                    </label>
                  </div>
                </div>

                <div className="mt-4 border-t border-slate-100 pt-4">
                  <p className="text-xs font-medium uppercase tracking-wide text-slate-400">
                    Permissions
                  </p>

                  {isAdmin ? (
                    <p className="mt-2 text-sm text-slate-500">
                      Admins always have full access — permissions can only be
                      customised for Managers.
                    </p>
                  ) : (
                    <div className="mt-3 grid gap-2 sm:grid-cols-2">
                      {ALL_PERMISSIONS.map((permission) => (
                        <label
                          key={permission}
                          className="flex cursor-pointer items-start gap-2 rounded-lg p-2 text-sm text-slate-700 hover:bg-slate-50"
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
                              {PERMISSION_LABELS[permission]}
                            </span>
                            <span className="block text-xs text-slate-500">
                              {PERMISSION_DESCRIPTIONS[permission]}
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
