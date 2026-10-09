/**
 * OpenStreetMap's free Nominatim service, used only for reverse geocoding
 * (pin -> address text) here. Its usage policy caps public, unauthenticated
 * use at roughly one request per second and asks that anything with real
 * production traffic self-host or use a paid provider instead — fine for an
 * occasional pin-drop at checkout, not something to call on every mouse move.
 * Callers are responsible for debouncing; this module doesn't rate-limit
 * itself.
 */
export interface ReverseGeocodeResult {
  line1: string;
  city: string;
  state: string;
  postalCode: string;
}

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
  const addr = body.address;
  if (!addr) return null;

  const streetParts = [addr.house_number, addr.road].filter(Boolean);
  const line1 =
    streetParts.length > 0
      ? streetParts.join(" ")
      : addr.suburb || addr.neighbourhood || body.display_name?.split(",")[0] || "";

  return {
    line1,
    city: addr.city || addr.town || addr.village || addr.suburb || "",
    state: addr.state || "",
    postalCode: addr.postcode || "",
  };
}
