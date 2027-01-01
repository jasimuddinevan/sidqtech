export type RateLimitScope = "whois" | "register";

export interface RateLimitConfig {
  limit: number;
  windowMs: number;
}

export const DOMAIN_RATE_LIMITS: Record<RateLimitScope, RateLimitConfig> = {
  whois: { limit: 10, windowMs: 60_000 },
  register: { limit: 20, windowMs: 60_000 },
};

export interface RateLimitResult {
  scope: RateLimitScope;
  allowed: boolean;
  limit: number;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

interface GlobalWithRateLimit {
  __sidqDomainRateLimitStore?: Map<string, number[]>;
}

function getStore(): Map<string, number[]> {
  const g = globalThis as typeof globalThis & GlobalWithRateLimit;
  if (!g.__sidqDomainRateLimitStore) {
    g.__sidqDomainRateLimitStore = new Map<string, number[]>();
  }
  return g.__sidqDomainRateLimitStore;
}

export function extractClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const first = forwarded.split(",")[0]?.trim();
    if (first) return first;
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  if (realIp) return realIp;
  const cfIp = request.headers.get("cf-connecting-ip")?.trim();
  if (cfIp) return cfIp;
  return "127.0.0.1";
}

/**
 * Sliding-window per-IP rate limiter (10/min for WHOIS, 20/min for domain registration search).
 */
export function consumeDomainRateLimit(
  scope: RateLimitScope,
  clientIp: string,
  now = Date.now()
): RateLimitResult {
  const { limit, windowMs } = DOMAIN_RATE_LIMITS[scope];
  const store = getStore();
  const key = `${scope}:${clientIp}`;
  const cutoff = now - windowMs;

  const existing = store.get(key) ?? [];
  const active = existing.filter((ts) => ts > cutoff);

  if (active.length >= limit) {
    const oldest = active[0] ?? now;
    const resetAt = oldest + windowMs;
    const retryAfterSeconds = Math.max(1, Math.ceil((resetAt - now) / 1000));
    store.set(key, active);
    return {
      scope,
      allowed: false,
      limit,
      remaining: 0,
      resetAt,
      retryAfterSeconds,
    };
  }

  active.push(now);
  store.set(key, active);

  // Opportunistic sweep to bound memory under heavy scan traffic
  if (store.size > 2000) {
    for (const [k, timestamps] of store.entries()) {
      if (timestamps.length === 0 || (timestamps[timestamps.length - 1] ?? 0) <= cutoff) {
        store.delete(k);
      }
    }
  }

  const oldest = active[0] ?? now;
  return {
    scope,
    allowed: true,
    limit,
    remaining: Math.max(0, limit - active.length),
    resetAt: oldest + windowMs,
    retryAfterSeconds: 0,
  };
}

export function buildRateLimitHeaders(result: RateLimitResult): Record<string, string> {
  const headers: Record<string, string> = {
    "X-RateLimit-Scope": result.scope,
    "X-RateLimit-Limit": String(result.limit),
    "X-RateLimit-Remaining": String(result.remaining),
    "X-RateLimit-Reset": String(Math.ceil(result.resetAt / 1000)),
  };
  if (!result.allowed) {
    headers["Retry-After"] = String(result.retryAfterSeconds);
  }
  return headers;
}
