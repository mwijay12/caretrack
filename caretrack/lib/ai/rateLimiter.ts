// ─── Per-user AI Rate Limiter (in-memory) ──────────────────────────────────
// Keyed by Firebase UID — resets on cold start or 1-minute window expiry

const AI_RATE_LIMIT_REQUESTS = 10;
const AI_RATE_LIMIT_WINDOW_MS = 60_000;

interface UserRateEntry {
  count: number;
  resetAt: number;
}

const userRateLimits = new Map<string, UserRateEntry>();

// Periodic cleanup every 5 minutes
if (typeof setInterval !== "undefined") {
  setInterval(() => {
    const now = Date.now();
    userRateLimits.forEach((entry, key) => {
      if (entry.resetAt < now) {
        userRateLimits.delete(key);
      }
    });
  }, 5 * 60 * 1000);
}

export interface AIRateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
  retryAfterSeconds: number;
}

export function checkAIRateLimit(uid: string): AIRateLimitResult {
  const now = Date.now();
  const key = `ai_${uid}`;
  const entry = userRateLimits.get(key);

  if (!entry || entry.resetAt < now) {
    userRateLimits.set(key, {
      count: 1,
      resetAt: now + AI_RATE_LIMIT_WINDOW_MS,
    });
    return {
      allowed: true,
      remaining: AI_RATE_LIMIT_REQUESTS - 1,
      resetAt: now + AI_RATE_LIMIT_WINDOW_MS,
      retryAfterSeconds: 0,
    };
  }

  if (entry.count >= AI_RATE_LIMIT_REQUESTS) {
    return {
      allowed: false,
      remaining: 0,
      resetAt: entry.resetAt,
      retryAfterSeconds: Math.ceil((entry.resetAt - now) / 1000),
    };
  }

  entry.count++;
  userRateLimits.set(key, entry);

  return {
    allowed: true,
    remaining: AI_RATE_LIMIT_REQUESTS - entry.count,
    resetAt: entry.resetAt,
    retryAfterSeconds: 0,
  };
}
