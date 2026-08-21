"use client";

import { useState } from "react";

import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { AddressInput } from "../api/addresses.api";
import { Address } from "../types/address.types";

export type AddressFormData = AddressInput & { saveAddress?: boolean };

interface AddressFormProps {
  onSubmit: (data: AddressFormData) => Promise<void> | void;
  onCancel?: () => void;
  submitLabel?: string;
  showSaveOption?: boolean;
  showDefaultOption?: boolean;
  address?: Address;
}

export default function AddressForm({
  onSubmit,
  onCancel,
  submitLabel = "Save Address",
  showSaveOption = false,
  showDefaultOption = false,
  address,
}: AddressFormProps) {
  const [fullName, setFullName] = useState(address?.fullName ?? "");
  const [phone, setPhone] = useState(address?.phone ?? "");
  const [line1, setLine1] = useState(address?.line1 ?? "");
  const [line2, setLine2] = useState(address?.line2 ?? "");
  const [city, setCity] = useState(address?.city ?? "");
  const [state, setState] = useState(address?.state ?? "");
  const [postalCode, setPostalCode] = useState(address?.postalCode ?? "");
  const [saveAddress, setSaveAddress] = useState(true);
  const [isDefault, setIsDefault] = useState(address?.isDefault ?? false);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);

    try {
      await onSubmit({
        fullName,
        phone,
        line1,
        line2: line2 || undefined,
        city,
        state,
        postalCode,
        ...(showSaveOption ? { saveAddress } : {}),
        ...(showDefaultOption ? { isDefault } : {}),
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <Label htmlFor="fullName">Full Name</Label>
          <Input
            id="fullName"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="phone">Phone</Label>
          <Input
            id="phone"
            type="tel"
            inputMode="numeric"
            maxLength={10}
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="10-digit mobile number"
            required
            className="h-10 rounded-xl"
          />
        </div>
      </div>

      <div className="space-y-1">
        <Label htmlFor="line1">Address Line 1</Label>
        <Input
          id="line1"
          value={line1}
          onChange={(e) => setLine1(e.target.value)}
          required
          className="h-10 rounded-xl"
        />
      </div>

      <div className="space-y-1">
        <Label htmlFor="line2">Address Line 2 (optional)</Label>
        <Input
          id="line2"
          value={line2}
          onChange={(e) => setLine2(e.target.value)}
          className="h-10 rounded-xl"
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <div className="space-y-1">
          <Label htmlFor="city">City</Label>
          <Input
            id="city"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            required
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="state">State</Label>
          <Input
            id="state"
            value={state}
            onChange={(e) => setState(e.target.value)}
            required
            className="h-10 rounded-xl"
          />
        </div>
        <div className="space-y-1">
          <Label htmlFor="postalCode">Postal Code</Label>
          <Input
            id="postalCode"
            inputMode="numeric"
            maxLength={6}
            value={postalCode}
            onChange={(e) => setPostalCode(e.target.value)}
            placeholder="6-digit PIN code"
            required
            className="h-10 rounded-xl"
          />
        </div>
      </div>

      {showSaveOption && (
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <Checkbox
            checked={saveAddress}
            onCheckedChange={(checked) => setSaveAddress(Boolean(checked))}
          />
          Save this address for next time
        </label>
      )}

      {showDefaultOption && (
        <label className="flex items-center gap-2 text-sm text-slate-600">
          <Checkbox
            checked={isDefault}
            onCheckedChange={(checked) => setIsDefault(Boolean(checked))}
          />
          Set as default address
        </label>
      )}

      <div className="flex gap-3">
        <Button
          type="submit"
          disabled={submitting}
          className="rounded-xl bg-[#214B8F] hover:bg-[#173A70]"
        >
          {submitting ? "Saving..." : submitLabel}
        </Button>
        {onCancel && (
          <Button type="button" variant="outline" onClick={onCancel} className="rounded-xl">
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}
