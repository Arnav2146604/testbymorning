/**
 * Rate Limiter
 * Simple in-memory rate limiter with sliding window.
 * For production, replace with Redis-backed limiter.
 */

interface RateLimitEntry {
  count: number;
  resetAt: number;
}

const store = new Map<string, RateLimitEntry>();

// Cleanup expired entries periodically
setInterval(() => {
  const now = Date.now();
  for (const [key, entry] of store.entries()) {
    if (entry.resetAt < now) store.delete(key);
  }
}, 60000); // Every minute

export interface RateLimitConfig {
  /** Unique key prefix (e.g., "scan", "tailor") */
  prefix: string;
  /** Maximum requests allowed in the window */
  limit: number;
  /** Window duration in milliseconds */
  window: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: Date;
  limit: number;
}

/**
 * Check rate limit for a given identifier (usually userId).
 */
export function checkRateLimit(
  identifier: string,
  config: RateLimitConfig
): RateLimitResult {
  const key = `${config.prefix}:${identifier}`;
  const now = Date.now();

  let entry = store.get(key);

  // Reset if window expired
  if (!entry || entry.resetAt < now) {
    entry = { count: 0, resetAt: now + config.window };
    store.set(key, entry);
  }

  entry.count++;

  const allowed = entry.count <= config.limit;
  const remaining = Math.max(0, config.limit - entry.count);

  return {
    allowed,
    remaining,
    resetAt: new Date(entry.resetAt),
    limit: config.limit,
  };
}

/**
 * Rate limit headers for API responses.
 */
export function rateLimitHeaders(result: RateLimitResult): Record<string, string> {
  return {
    "X-RateLimit-Limit": result.limit.toString(),
    "X-RateLimit-Remaining": result.remaining.toString(),
    "X-RateLimit-Reset": result.resetAt.toISOString(),
  };
}

// Preset configurations
export const RATE_LIMITS = {
  freeScan: {
    prefix: "scan-free",
    limit: 3,
    window: 24 * 60 * 60 * 1000, // 24 hours
  },
  smartTailor: {
    prefix: "tailor-smart",
    limit: 20,
    window: 30 * 24 * 60 * 60 * 1000, // 30 days
  },
  coverLetter: {
    prefix: "cover-letter",
    limit: 10,
    window: 30 * 24 * 60 * 60 * 1000, // 30 days
  },
  extensionMatchScore: {
    prefix: "ext-match",
    limit: 50,
    window: 60 * 60 * 1000, // 1 hour
  },
  authAttempt: {
    prefix: "auth",
    limit: 10,
    window: 15 * 60 * 1000, // 15 minutes
  },
  passwordReset: {
    prefix: "pwd-reset",
    limit: 3,
    window: 60 * 60 * 1000, // 1 hour
  },
} as const;
