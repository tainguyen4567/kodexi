interface CacheEntry<T> {
  value: T;
  storedAt: number;
  expiresAt: number;
}

const STORAGE_PREFIX = 'kodexi_cache_v1:';
const memoryCache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

function readSessionStorage<T>(key: string): CacheEntry<T> | null {
  try {
    const raw = sessionStorage.getItem(`${STORAGE_PREFIX}${key}`);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CacheEntry<T>;
    if (!parsed || typeof parsed.expiresAt !== 'number') return null;
    if (parsed.expiresAt <= Date.now()) {
      sessionStorage.removeItem(`${STORAGE_PREFIX}${key}`);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function writeSessionStorage<T>(key: string, entry: CacheEntry<T>): void {
  try {
    sessionStorage.setItem(`${STORAGE_PREFIX}${key}`, JSON.stringify(entry));
  } catch {
    // Ignore storage quota or private browsing errors
  }
}

/**
 * Synchronously reads valid cached data so components can render immediately with zero flicker.
 */
export function getCachedData<T>(key: string): T | null {
  const mem = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (mem && mem.expiresAt > Date.now()) {
    return mem.value;
  }
  const stored = readSessionStorage<T>(key);
  if (stored) {
    memoryCache.set(key, stored);
    return stored.value;
  }
  return null;
}

/**
 * Fetches data with TTL caching, in-flight deduplication, and background SWR refresh.
 */
export async function fetchWithCache<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>,
  onBackgroundUpdate?: (fresh: T) => void
): Promise<T> {
  const now = Date.now();
  const mem =
    (memoryCache.get(key) as CacheEntry<T> | undefined) || readSessionStorage<T>(key) || undefined;

  if (mem && mem.expiresAt > now) {
    memoryCache.set(key, mem);
    const age = now - mem.storedAt;
    // Refresh silently in background if older than half TTL
    if (age > ttlMs * 0.5 && !inFlight.has(key)) {
      void refreshAndStore(key, ttlMs, fetcher).then((fresh) => {
        if (fresh !== undefined && onBackgroundUpdate) {
          onBackgroundUpdate(fresh);
        }
      });
    }
    return mem.value;
  }

  const running = inFlight.get(key) as Promise<T> | undefined;
  if (running) {
    return running;
  }

  return refreshAndStore(key, ttlMs, fetcher) as Promise<T>;
}

async function refreshAndStore<T>(
  key: string,
  ttlMs: number,
  fetcher: () => Promise<T>
): Promise<T> {
  const promise = (async () => {
    try {
      const fresh = await fetcher();
      const now = Date.now();
      const entry: CacheEntry<T> = {
        value: fresh,
        storedAt: now,
        expiresAt: now + ttlMs,
      };
      memoryCache.set(key, entry);
      writeSessionStorage(key, entry);
      return fresh;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}

export function invalidateClientCache(prefixes: string[]): void {
  for (const key of Array.from(memoryCache.keys())) {
    if (prefixes.some((p) => key.startsWith(p))) {
      memoryCache.delete(key);
    }
  }
  try {
    for (let i = sessionStorage.length - 1; i >= 0; i--) {
      const storageKey = sessionStorage.key(i);
      if (!storageKey || !storageKey.startsWith(STORAGE_PREFIX)) continue;
      const cacheKey = storageKey.slice(STORAGE_PREFIX.length);
      if (prefixes.some((p) => cacheKey.startsWith(p))) {
        sessionStorage.removeItem(storageKey);
      }
    }
  } catch {
    // Ignore storage access errors
  }
}
