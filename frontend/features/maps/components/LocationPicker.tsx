"use client";

import { useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import { Crosshair, MapPin, Search } from "lucide-react";

import {
  reverseGeocode,
  searchLocation,
  type LocationSearchResult,
  type ReverseGeocodeResult,
} from "../api/geocode";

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
 * Shown open by default, above the text fields — dropping the pin (by drag,
 * by clicking the map, or by searching for a place by name) reverse-
 * geocodes it and hands the result back to the caller, which fills in
 * whatever text fields are still empty. The text fields stay fully editable
 * regardless, so the map is a shortcut, not a gate: someone who'd rather
 * just type can ignore it entirely.
 */
export default function LocationPicker({
  onLocationPicked,
  initialPosition,
}: LocationPickerProps) {
  const [position, setPosition] = useState(initialPosition ?? DEFAULT_CENTER);
  const [recenterToken, setRecenterToken] = useState(0);
  const [locating, setLocating] = useState(false);
  const [resolving, setResolving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState<LocationSearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  // Distinct from `searching`: tells "haven't searched this yet" apart from
  // "searched and genuinely found nothing", so a no-match query can show
  // "No results found" instead of just silently showing an empty dropdown.
  const [hasSearched, setHasSearched] = useState(false);
  const [resultsOpen, setResultsOpen] = useState(false);
  const searchDebounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Debounced free-text place search — same ~1-req/sec fair-use ceiling as
  // the reverse-geocode call below, so this waits for a pause in typing
  // rather than firing on every keystroke.
  useEffect(() => {
    const term = query.trim();
    if (term.length < 3) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSearchResults([]);
      setHasSearched(false);
      return;
    }

    if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    searchDebounceRef.current = setTimeout(() => {
      setSearching(true);
      setHasSearched(false);
      searchLocation(term)
        .then(setSearchResults)
        .catch(() => setSearchResults([]))
        .finally(() => {
          setSearching(false);
          setHasSearched(true);
        });
    }, 450);

    return () => {
      if (searchDebounceRef.current) clearTimeout(searchDebounceRef.current);
    };
  }, [query]);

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

  const pickSearchResult = (result: LocationSearchResult) => {
    setQuery("");
    setSearchResults([]);
    setResultsOpen(false);
    setPosition({ lat: result.lat, lng: result.lng });
    setRecenterToken((t) => t + 1);
    setError(null);
    // Already has structured address fields from the search call itself —
    // no need for a second reverse-geocode round-trip to the same point.
    onLocationPicked({
      lat: result.lat,
      lng: result.lng,
      line1: result.line1,
      city: result.city,
      state: result.state,
      postalCode: result.postalCode,
    });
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

  return (
    <div className="space-y-2 rounded-xl border border-ink-200 p-3">
      <p className="flex items-center gap-1.5 text-sm font-medium text-ink-700">
        <MapPin className="h-4 w-4 text-brand" /> Drag the pin to your delivery spot
      </p>

      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setResultsOpen(true);
          }}
          onFocus={() => setResultsOpen(true)}
          onBlur={() => setTimeout(() => setResultsOpen(false), 150)}
          onKeyDown={(e) => {
            // This input sits inside the address form — without this,
            // Enter submits that form instead of just confirming a search,
            // which on the checkout/addresses page meant it silently
            // navigated away instead of searching.
            if (e.key === "Enter") e.preventDefault();
          }}
          placeholder="Search for a place, street or landmark…"
          className="h-10 w-full rounded-lg border border-ink-200 pl-9 pr-3 text-sm outline-none focus:border-brand"
        />

        {resultsOpen && (searching || searchResults.length > 0 || hasSearched) && (
          // Leaflet's own zoom controls sit at z-index 1000 by default — a
          // tie there resolves by paint order, and the map (painted after
          // this dropdown in the DOM) would win and show through it. 1001
          // guarantees this always sits above the map regardless.
          <div className="absolute z-[1001] mt-1 w-full overflow-hidden rounded-lg border border-ink-200 bg-surface shadow-lg">
            {searching ? (
              <p className="px-3 py-2 text-sm text-ink-400">Searching…</p>
            ) : searchResults.length === 0 ? (
              <p className="px-3 py-2 text-sm text-ink-400">
                No results found. Try a nearby road, area or landmark name.
              </p>
            ) : (
              searchResults.map((result, i) => (
                <button
                  key={`${result.lat},${result.lng},${i}`}
                  type="button"
                  // Mousedown, not click — the input's blur fires first and
                  // would close this dropdown before an ordinary click lands.
                  onMouseDown={(e) => {
                    e.preventDefault();
                    pickSearchResult(result);
                  }}
                  className="block w-full px-3 py-2 text-left text-sm text-ink-700 hover:bg-brand-subtle"
                >
                  {result.label}
                </button>
              ))
            )}
          </div>
        )}
      </div>

      <MapView position={position} onDrop={settlePin} recenterToken={recenterToken} />

      <div className="flex items-center justify-end gap-3">
        {resolving && <span className="text-xs text-ink-400">Looking up address…</span>}
        <button
          type="button"
          onClick={useMyLocation}
          disabled={locating}
          className="flex items-center gap-1.5 rounded-lg border border-brand/20 bg-brand-subtle px-3 py-2 text-sm font-medium text-brand transition-colors hover:border-brand/30 hover:bg-brand-subtle-strong disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Crosshair className="h-4 w-4" />
          {locating ? "Locating…" : "Use my current location"}
        </button>
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}
