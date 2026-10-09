"use client";

import dynamic from "next/dynamic";
import { ExternalLink } from "lucide-react";

// Same reasoning as LocationPicker: Leaflet touches `window` at import
// time, so this has to be client-only.
const MapView = dynamic(() => import("./MapView"), {
  ssr: false,
  loading: () => (
    <div className="flex h-48 w-full items-center justify-center rounded-xl bg-ink-50 text-sm text-ink-400">
      Loading map…
    </div>
  ),
});

interface DeliveryLocationMapProps {
  latitude: number;
  longitude: number;
}

/** Read-only pin display — where the customer dropped it at checkout, not
 *  editable here. Staff use this to see the exact delivery spot at a
 *  glance; the text address stays the actual shipping record of truth. */
export default function DeliveryLocationMap({
  latitude,
  longitude,
}: DeliveryLocationMapProps) {
  return (
    <div className="space-y-2">
      <MapView position={{ lat: latitude, lng: longitude }} />
      <div className="flex justify-end">
        <a
          href={`https://www.google.com/maps?q=${latitude},${longitude}`}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1.5 rounded-lg border border-brand/20 bg-brand-subtle px-3 py-2 text-sm font-medium text-brand transition-colors hover:border-brand/30 hover:bg-brand-subtle-strong"
        >
          <ExternalLink className="h-4 w-4" /> Open in Google Maps
        </a>
      </div>
    </div>
  );
}
