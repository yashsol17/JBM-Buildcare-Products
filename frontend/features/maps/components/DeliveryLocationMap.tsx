"use client";

import dynamic from "next/dynamic";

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
  return <MapView position={{ lat: latitude, lng: longitude }} />;
}
