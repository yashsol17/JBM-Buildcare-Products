/**
 * Tiny in-memory TTL cache for read-heavy, rarely-changing data (categories,
 * anything else fetched identically from multiple places). Sits in front of
 * the network call, not a replacement for the backend's own HTTP
 * Cache-Control headers — this avoids even constructing the request when a
 * fresh-enough value is already sitting in memory from a previous mount.
 *
 * Deliberately module-level rather than React state: the whole point is to
 * survive component unmount/remount (e.g. navigating away from /products
 * and back), which a useState/useRef scoped to one component can't do.
 */

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const store = new Map<string, CacheEntry<unknown>>();

export const cachedFetch = async <T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> => {
  const cached = store.get(key);
  if (cached && cached.expiresAt > Date.now()) {
    return cached.value as T;
  }

  const value = await fetcher();
  store.set(key, { value, expiresAt: Date.now() + ttlMs });
  return value;
};

/** Call after a mutation so the next read doesn't serve stale cached data. */
export const invalidateCache = (key: string) => {
  store.delete(key);
};
