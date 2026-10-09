"use client";

import { useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Crosshair, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { reverseGeocode, type ReverseGeocodeResult } from "../api/geocode";

// Leaflet touches `window` at module-load time (not just at render time), so
// a plain import would crash during Next's server render. Loaded client-only.
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-64 w-full items-center justify-center rounded-xl bg-ink-50 text-sm text-ink-400">
      Loading map…
    </div>
  ),
});

// JBM's own registered location — a reasonable default center for a pin that
// hasn't been placed yet, same coordinates already used on the Contact page.
const DEFAULT_CENTER = { lat: 18.671167, lng: 73.719694 };

export type PickedLocation = { lat: number; lng: number } & Partial<ReverseGeocodeResult>;

interface LocationPickerProps {
  onLocationPicked: (location: PickedLocation) => void;
  /** Pre-fills the pin if the address being edited already has coordinates. */
  initialPosition?: { lat: number; lng: number };
}

/**
 * Collapsed by default — this sits alongside the existing manual address
 * fields as an optional shortcut, not a replacement for them. Expanding it
 * shows a drag-a-pin map; dropping the pin (by drag or by clicking the map)
 * reverse-geocodes it and hands the result back to the caller, which decides
 * whether/how to fill its own text fields from it.
 */
export default function LocationPicker({
  onLocationPicked,
  initialPosition,
}: LocationPickerProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState(initialPosition ?? DEFAULT_CENTER);
  const [recenterToken, setRecenterToken] = useState(0);
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const settlePin = (lat: number, lng: number) => {
    setPosition({ lat, lng });
    setError(null);

    // Debounced so a drag gesture (many intermediate dragend-adjacent calls
    // in quick succession) doesn't fire a burst of requests against
    // Nominatim's roughly-1-per-second fair-use limit.
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(async () => {
      setResolving(true);
      try {
        const result = await reverseGeocode(lat, lng);
        if (result) {
          onLocationPicked({ lat, lng, ...result });
        } else {
          onLocationPicked({ lat, lng });
          setError("Couldn't read an address for this spot — coordinates were still saved.");
        }
      } catch {
        onLocationPicked({ lat, lng });
        setError("Couldn't reach the address lookup service — coordinates were still saved.");
      } finally {
        setResolving(false);
      }
    }, 600);
  };

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setError("Your browser doesn't support location access.");
      return;
    }

    setLocating(true);
    setError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLocating(false);
        setRecenterToken((t) => t + 1);
        settlePin(pos.coords.latitude, pos.coords.longitude);
      },
      () => {
        setLocating(false);
        setError("Couldn't get your location — check that location access is allowed.");
      },
      { enableHighAccuracy: true, timeout: 10_000 }
    );
  };

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="flex items-center gap-1.5 text-sm font-medium text-brand hover:underline"
      >
        <MapPin className="h-4 w-4" /> Pick location on map instead
      </button>
    );
  }

  return (
    <div className="space-y-2 rounded-xl border border-ink-200 p-3">
      <div className="flex items-center justify-between">
        <p className="flex items-center gap-1.5 text-sm font-medium text-ink-700">
          <MapPin className="h-4 w-4 text-brand" /> Drag the pin to your delivery spot
        </p>
        <button
          type="button"
          onClick={() => setOpen(false)}
          className="text-xs text-ink-400 hover:text-ink-600"
        >
          Hide map
        </button>
      </div>

      <MapView position={position} onDrop={settlePin} recenterToken={recenterToken} />

      <div className="flex items-center justify-between gap-2">
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={useMyLocation}
          disabled={locating}
          className="rounded-lg"
        >
          <Crosshair className="mr-1.5 h-3.5 w-3.5" />
          {locating ? "Locating…" : "Use my current location"}
        </Button>
        {resolving && <span className="text-xs text-ink-400">Looking up address…</span>}
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
