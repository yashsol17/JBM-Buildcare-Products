"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { Camera, Check, Mail, Phone, User as UserIcon } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { ApiError } from "@/lib/api";
import { isValidName, isValidPhone, NAME_ERROR, PHONE_ERROR } from "@/lib/validation";
import { useAuth } from "@/features/auth/context/AuthContext";
import { SafeUser } from "@/features/auth/types/auth.types";
import PolicyModal from "@/features/auth/components/PolicyModal";
import { updateProfile, uploadAvatar } from "../api/profile.api";

const MAX_AVATAR_SIZE_BYTES = 5 * 1024 * 1024;

const initials = (user: SafeUser) =>
  `${user.firstName[0] ?? ""}${user.lastName[0] ?? ""}`.toUpperCase();

export default function ProfileForm({ user }: { user: SafeUser }) {
  const { setUser } = useAuth();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [firstName, setFirstName] = useState(user.firstName);
  const [lastName, setLastName] = useState(user.lastName);
  const [phone, setPhone] = useState(user.phone ?? "");
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [policyModalOpen, setPolicyModalOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);
  const [saving, setSaving] = useState(false);
  const [avatarError, setAvatarError] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);

  const needsTerms = !user.termsAcceptedAt;

  const dirty =
    firstName !== user.firstName ||
    lastName !== user.lastName ||
    phone !== (user.phone ?? "") ||
    (needsTerms && acceptedTerms);

  const handleAvatarPick = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setAvatarError(null);

    if (!file.type.startsWith("image/")) {
      setAvatarError("Please choose an image file");
      return;
    }
    if (file.size > MAX_AVATAR_SIZE_BYTES) {
      setAvatarError("Image must be under 5MB");
      return;
    }

    setUploadingAvatar(true);
    try {
      const res = await uploadAvatar(file);
      setUser(res.data.user);
    } catch (err) {
      setAvatarError(err instanceof ApiError ? err.message : "Could not upload photo");
    } finally {
      setUploadingAvatar(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaved(false);

    if (firstName.trim().length < 2 || !isValidName(firstName)) {
      setError(`First name: ${NAME_ERROR.toLowerCase()}`);
      return;
    }
    if (lastName.trim().length < 2 || !isValidName(lastName)) {
      setError(`Last name: ${NAME_ERROR.toLowerCase()}`);
      return;
    }
    if (!isValidPhone(phone)) {
      setError(PHONE_ERROR);
      return;
    }
    if (needsTerms && !acceptedTerms) {
      setError("You must accept the Terms & Conditions and Privacy Policy");
      return;
    }

    setSaving(true);
    try {
      const res = await updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        phone: phone.trim(),
        ...(needsTerms && acceptedTerms ? { acceptedTerms: true as const } : {}),
      });
      setUser(res.data.user);
      setSaved(true);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Could not save changes");
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="rounded-2xl border border-slate-200 p-6">
      <div className="flex items-center gap-4">
        <div className="group relative h-16 w-16 shrink-0">
          {user.avatarUrl ? (
            <Image
              src={user.avatarUrl}
              alt=""
              fill
              sizes="64px"
              className="rounded-full object-cover"
            />
          ) : (
            <div className="flex h-16 w-16 items-center justify-center rounded-full bg-[#eff4fb] text-xl font-bold text-[#214B8F]">
              {initials(user)}
            </div>
          )}
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={uploadingAvatar}
            aria-label="Change profile photo"
            className="absolute inset-0 flex items-center justify-center rounded-full bg-slate-900/0 text-transparent transition-colors group-hover:bg-slate-900/40 group-hover:text-white disabled:bg-slate-900/40 disabled:text-white"
          >
            <Camera className="h-5 w-5" />
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleAvatarPick}
            className="hidden"
          />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-800">
            {user.firstName} {user.lastName}
          </h2>
          <p className="text-sm text-slate-500">{user.email}</p>
          {uploadingAvatar && <p className="text-xs text-slate-400">Uploading...</p>}
          {avatarError && <p className="text-xs text-destructive">{avatarError}</p>}
        </div>
      </div>

      <form className="mt-6 space-y-5" onSubmit={handleSubmit}>
        {error && (
          <p className="rounded-lg bg-destructive/10 px-4 py-2 text-sm text-destructive">
            {error}
          </p>
        )}
        {saved && !dirty && (
          <p className="flex items-center gap-1.5 rounded-lg bg-green-50 px-4 py-2 text-sm text-green-700">
            <Check className="h-4 w-4" /> Profile updated
          </p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="firstName">First Name</Label>
            <div className="relative">
              <UserIcon className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
              <Input
                id="firstName"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                className="h-12 rounded-xl pl-12"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="lastName">Last Name</Label>
            <Input
              id="lastName"
              value={lastName}
              onChange={(e) => setLastName(e.target.value)}
              className="h-12 rounded-xl"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="email">Email Address</Label>
          <div className="relative">
            <Mail className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              id="email"
              value={user.email}
              disabled
              className="h-12 rounded-xl pl-12 text-slate-400"
            />
          </div>
          <p className="text-xs text-slate-400">
            Your email is tied to your account and can&apos;t be changed here.
          </p>
        </div>

        <div className="space-y-2">
          <Label htmlFor="phone">Mobile Number</Label>
          <div className="relative">
            <Phone className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <Input
              id="phone"
              type="tel"
              inputMode="numeric"
              maxLength={10}
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="10-digit mobile number"
              className="h-12 rounded-xl pl-12"
            />
          </div>
        </div>

        {needsTerms && (
          <label className="flex items-start gap-2.5 text-sm text-slate-600">
            <Checkbox
              checked={acceptedTerms}
              onCheckedChange={(checked) => setAcceptedTerms(Boolean(checked))}
              className="mt-0.5"
            />
            <span>
              I agree to the{" "}
              <button
                type="button"
                onClick={() => setPolicyModalOpen(true)}
                className="font-semibold text-[#214B8F] underline underline-offset-2"
              >
                Terms &amp; Conditions and Privacy Policy
              </button>
            </span>
          </label>
        )}

        <Button
          type="submit"
          disabled={saving || !dirty}
          className="h-12 rounded-xl bg-[#214B8F] px-8 text-base hover:bg-[#173A70]"
        >
          {saving ? "Saving..." : "Save Changes"}
        </Button>
      </form>

      {policyModalOpen && (
        <PolicyModal
          onAgree={() => {
            setAcceptedTerms(true);
            setPolicyModalOpen(false);
          }}
          onClose={() => setPolicyModalOpen(false)}
        />
      )}
    </Card>
  );
}
