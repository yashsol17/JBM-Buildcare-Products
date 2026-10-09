"use client";

import "leaflet/dist/leaflet.css";
import "leaflet-gesture-handling/dist/leaflet-gesture-handling.css";
import { useEffect, useRef } from "react";
import L from "leaflet";
import { GestureHandling } from "leaflet-gesture-handling";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";

// Without this, a plain scroll/trackpad-pinch over the map either does
// nothing (scrollWheelZoom off, which is what made two-finger zoom appear
// "broken") or hijacks the page's own scroll the moment the cursor passes
// over the map (scrollWheelZoom on). This plugin's the standard fix: it
// intercepts the gesture, shows a brief "use two fingers to move the map" /
// "use ctrl + scroll to zoom" hint, and only engages the map's own zoom/pan
// once the visitor commits to interacting with it — smooth pinch-zoom and
// two-finger panning, with no page-scroll stealing. Registered once, module
// scope — guarded with a flag on the Leaflet module object itself (not just
// a local variable) since Next's dev-mode HMR can re-evaluate this file
// without a full page reload, and registering the same handler twice throws.
const L_WITH_FLAG = L as unknown as { __jbmGestureHandlingRegistered?: boolean };
if (!L_WITH_FLAG.__jbmGestureHandlingRegistered) {
  L_WITH_FLAG.__jbmGestureHandlingRegistered = true;
  L.Map.addInitHook("addHandler", "gestureHandling", GestureHandling);
}

// Leaflet's default marker icon references image paths relative to its own
// package, which Next's bundler doesn't resolve — the marker renders as a
// broken image without this. Pointed at Leaflet's own CDN-hosted copies
// rather than bundling the assets ourselves, since this is the one piece of
// the map that genuinely doesn't need to be self-hosted.
const markerIcon = L.icon({
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MapViewProps {
  position: { lat: number; lng: number };
  /** Omit entirely for a read-only display (e.g. staff viewing where a
   *  customer's pin landed) — the marker stops being draggable and clicking
   *  the map no longer moves it. */
  onDrop?: (lat: number, lng: number) => void;
  /** Bumped by the caller to re-center the map on a fresh GPS fix without
   *  fighting the user's own pan/zoom on every render. Irrelevant (and
   *  omittable) in read-only mode, since there's never a new fix to jump to. */
  recenterToken?: number;
}

/** Recenters the map imperatively when `recenterToken` changes, and nothing
 *  else — a plain `center` prop on MapContainer only applies on first
 *  mount, so without this a GPS fix after the map's already open would be
 *  silently ignored. */
function RecenterOnToken({
  position,
  recenterToken,
}: {
  position: { lat: number; lng: number };
  recenterToken: number;
}) {
  const map = useMapEvents({});
  const lastToken = useRef(recenterToken);

  useEffect(() => {
    if (recenterToken !== lastToken.current) {
      lastToken.current = recenterToken;
      map.setView([position.lat, position.lng], map.getZoom());
    }
  }, [recenterToken, position, map]);

  return null;
}

/** Leaflet measures its container's pixel size once, at creation — if that
 *  happens while the surrounding layout is still settling (a card that's
 *  mid-transition, a column whose final width depends on a sibling that
 *  hasn't rendered yet), the map freezes at whatever size it saw first and
 *  the tiles stop lining up with the container on resize. A ResizeObserver
 *  on the map's own container catches every later size change — orientation
 *  flips, a sidebar collapsing, the window resizing — and tells Leaflet to
 *  re-measure, which plain CSS can't do for a canvas-like widget like this. */
function InvalidateSizeOnResize() {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(container);
    return () => observer.disconnect();
  }, [map]);

  return null;
}

function ClickToDrop({ onDrop }: { onDrop: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(e) {
      onDrop(e.latlng.lat, e.latlng.lng);
    },
  });
  return null;
}

export default function MapView({ position, onDrop, recenterToken }: MapViewProps) {
  const readOnly = !onDrop;

  return (
    <MapContainer
      center={[position.lat, position.lng]}
      zoom={16}
      scrollWheelZoom
      // Not a typed MapContainer prop (it's this plugin's own L.Map option,
      // read by the handler registered above) — react-leaflet forwards
      // unrecognized props straight through to the underlying L.map(...)
      // constructor, so this still reaches Leaflet correctly.
      {...({ gestureHandling: true } as Record<string, unknown>)}
      className="h-64 w-full rounded-xl"
    >
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <Marker
        position={[position.lat, position.lng]}
        icon={markerIcon}
        draggable={!readOnly}
        eventHandlers={
          onDrop
            ? {
                dragend: (e) => {
                  const { lat, lng } = e.target.getLatLng();
                  onDrop(lat, lng);
                },
              }
            : undefined
        }
      />
      {onDrop && <ClickToDrop onDrop={onDrop} />}
      {onDrop && <RecenterOnToken position={position} recenterToken={recenterToken ?? 0} />}
      <InvalidateSizeOnResize />
    </MapContainer>
  );
}
