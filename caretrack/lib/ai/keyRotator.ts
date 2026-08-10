// ─── Key Rotator Utility for Multi-Key Fallback ─────────────────────────────
// Supports comma-separated keys in environment variables (e.g. GEMINI_KEYS)

export function getKeysForProvider(
  primaryEnvName: string,
  multiKeyEnvName: string
): string[] {
  const multiStr = process.env[multiKeyEnvName];
  const singleStr = process.env[primaryEnvName];

  const keys: string[] = [];

  if (multiStr) {
    const parts = multiStr
      .split(",")
      .map((k) => k.trim())
      .filter((k) => k.length > 0 && !k.startsWith("your_"));
    keys.push(...parts);
  }

  if (singleStr && !singleStr.startsWith("your_")) {
    const trimmed = singleStr.trim();
    if (!keys.includes(trimmed)) {
      keys.unshift(trimmed);
    }
  }

  return keys;
}

// Track blacklisted/failed keys temporarily (15 minute cooldown)
const blacklistedKeys = new Map<string, number>();
const BLACKLIST_COOLDOWN_MS = 15 * 60_000;

export function isKeyValid(key: string): boolean {
  const blacklistedAt = blacklistedKeys.get(key);
  if (!blacklistedAt) return true;

  if (Date.now() - blacklistedAt > BLACKLIST_COOLDOWN_MS) {
    blacklistedKeys.delete(key);
    return true;
  }
  return false;
}

export function blacklistKey(key: string, reason?: string): void {
  console.warn(`[Key Rotator] Temporarily blacklisting key (${key.slice(0, 10)}...): ${reason || "Failed/Rate-limited"}`);
  blacklistedKeys.set(key, Date.now());
}

export function getNextValidKey(
  primaryEnvName: string,
  multiKeyEnvName: string
): string | null {
  const keys = getKeysForProvider(primaryEnvName, multiKeyEnvName);
  const validKeys = keys.filter(isKeyValid);

  if (validKeys.length === 0) {
    return null;
  }

  // Return a random or round-robin valid key
  const randomIndex = Math.floor(Math.random() * validKeys.length);
  return validKeys[randomIndex];
}
