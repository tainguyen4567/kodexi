import { env } from '../config/env';

interface CacheEntry<T> {
  value: T;
  expiresAt: number;
}

const memoryCache = new Map<string, CacheEntry<unknown>>();
const inFlight = new Map<string, Promise<unknown>>();

const hasUpstash = (): boolean =>
  Boolean(env.upstashRedisRestUrl && env.upstashRedisRestToken);

async function upstashRequest<T>(command: Array<string | number>): Promise<T | null> {
  if (!hasUpstash()) return null;
  try {
    const res = await fetch(env.upstashRedisRestUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${env.upstashRedisRestToken}`,
        'Content-Type': 'application/json',
      },
      signal: AbortSignal.timeout(2500),
      body: JSON.stringify(command),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as { result?: T };
    return json.result ?? null;
  } catch {
    return null;
  }
}

/**
 * Reads from fast in-memory cache (and optional Upstash Redis), deduplicating concurrent misses.
 */
export async function cacheGetOrSet<T>(
  key: string,
  ttlSeconds: number,
  loader: () => Promise<T>
): Promise<T> {
  const now = Date.now();
  const cached = memoryCache.get(key) as CacheEntry<T> | undefined;
  if (cached && cached.expiresAt > now) {
    return cached.value;
  }

  const running = inFlight.get(key) as Promise<T> | undefined;
  if (running) {
    return running;
  }

  const promise = (async () => {
    try {
      if (hasUpstash()) {
        const remoteRaw = await upstashRequest<string>(['GET', key]);
        if (typeof remoteRaw === 'string') {
          const parsed = JSON.parse(remoteRaw) as T;
          memoryCache.set(key, { value: parsed, expiresAt: Date.now() + ttlSeconds * 1000 });
          return parsed;
        }
      }

      const fresh = await loader();
      memoryCache.set(key, { value: fresh, expiresAt: Date.now() + ttlSeconds * 1000 });

      if (hasUpstash()) {
        void upstashRequest(['SET', key, JSON.stringify(fresh), 'EX', ttlSeconds]);
      }

      return fresh;
    } finally {
      inFlight.delete(key);
    }
  })();

  inFlight.set(key, promise);
  return promise;
}

export async function cacheDelete(keys: string[]): Promise<void> {
  for (const key of keys) {
    memoryCache.delete(key);
  }
  if (hasUpstash() && keys.length > 0) {
    await upstashRequest(['DEL', ...keys]);
  }
}

export const CACHE_KEYS = {
  PUBLIC_HOME: 'kodexi:public:home',
  PUBLIC_PRODUCTS: 'kodexi:public:products',
  PUBLIC_SOURCE_CODES: 'kodexi:public:source_codes',
  PUBLIC_GAMES: 'kodexi:public:games',
  PUBLIC_POSTS: 'kodexi:public:posts',
  PUBLIC_AFFILIATES: 'kodexi:public:affiliates',
  productBySlug: (slug: string) => `kodexi:public:product:${slug}`,
  feedbackByTarget: (targetType: string, targetId: string) =>
    `kodexi:public:feedback:${targetType}:${targetId}`,
};
