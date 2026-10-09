/**
 * OpenStreetMap's free Nominatim service — reverse geocoding (pin -> address
 * text) and forward geocoding (typed text -> places) both live here. Its
 * usage policy caps public, unauthenticated use at roughly one request per
 * second and asks that anything with real production traffic self-host or
 * use a paid provider instead — fine for an occasional pin-drop or address
 * search at checkout, not something to call on every mouse move or
 * keystroke. Callers are responsible for debouncing; this module doesn't
 * rate-limit itself.
 */
export interface ReverseGeocodeResult {
  line1: string;
  city: string;
  state: string;
  postalCode: string;
}

const addressFromNominatim = (
  addr: Record<string, string> | undefined,
  fallbackLabel?: string
): ReverseGeocodeResult => {
  const streetParts = [addr?.house_number, addr?.road].filter(Boolean);
  return {
    line1:
      streetParts.length > 0
        ? streetParts.join(" ")
        : addr?.suburb || addr?.neighbourhood || fallbackLabel?.split(",")[0] || "",
    city: addr?.city || addr?.town || addr?.village || addr?.suburb || "",
    state: addr?.state || "",
    postalCode: addr?.postcode || "",
  };
};

export async function reverseGeocode(
  lat: number,
  lng: number
): Promise<ReverseGeocodeResult | null> {
  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lng}&addressdetails=1`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return null;

  const body = await res.json();
  if (!body.address) return null;

  return addressFromNominatim(body.address, body.display_name);
}

export type LocationSearchResult = ReverseGeocodeResult & {
  label: string;
  lat: number;
  lng: number;
};

const runSearch = async (query: string): Promise<LocationSearchResult[]> => {
  const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(query)}&countrycodes=in&addressdetails=1&limit=5`;

  const res = await fetch(url, {
    headers: { Accept: "application/json" },
  });
  if (!res.ok) return [];

  const body = await res.json();
  if (!Array.isArray(body)) return [];

  return body.map((item) => ({
    label: item.display_name as string,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
    ...addressFromNominatim(item.address, item.display_name),
  }));
};

/**
 * Forward geocoding (typed text -> a short list of places) for the free-text
 * search box above the map. Requests structured address details alongside
 * each result so picking one can fill the text fields directly, without a
 * second Nominatim call to reverse-geocode the same point right after.
 * Biased toward India (`countrycodes=in`) since that's the only region this
 * store delivers to — an unscoped search would otherwise happily return a
 * same-named town on the other side of the world.
 *
 * Nominatim indexes streets and areas far more completely than individual
 * buildings or business names — a named society or office park genuinely
 * often isn't in its data at all, unlike Google's Places index. Rather than
 * surface a dead end for "Silicon Elite, Hinjewadi, Pune" just because
 * "Silicon Elite" isn't there, this retries with the query trimmed down to
 * its last few words (dropping the specific/unrecognized part first) until
 * something matches or there's nothing left to drop — so the search still
 * lands on the right area/road even when the exact building name doesn't
 * resolve. Sequential, not parallel, with a pause between attempts — the
 * ~1-req/sec fair-use ceiling is a *minimum* gap, not a request budget, so
 * firing three attempts back to back (even sequentially) risks exactly the
 * same throttling a burst of parallel requests would.
 */
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export async function searchLocation(query: string): Promise<LocationSearchResult[]> {
  const words = query.trim().split(/\s+/);

  for (let dropped = 0; dropped <= Math.min(2, words.length - 1); dropped++) {
    if (dropped > 0) await sleep(1100);
    const attempt = words.slice(dropped).join(" ");
    const results = await runSearch(attempt);
    if (results.length > 0) return results;
  }

  return [];
}
