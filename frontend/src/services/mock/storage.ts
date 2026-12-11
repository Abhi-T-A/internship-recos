/**
 * Small typed wrapper over localStorage for demo mode.
 * Everything here is mock-only and never used when a real backend is configured.
 */

const PREFIX = "ir:v1:";

function hasStorage(): boolean {
  return typeof window !== "undefined" && typeof window.localStorage !== "undefined";
}

export function readJson<T>(key: string, fallback: T, store: "local" | "session" = "local"): T {
  if (!hasStorage()) return fallback;
  const storage = store === "local" ? window.localStorage : window.sessionStorage;
  const raw = storage.getItem(PREFIX + key);
  if (raw === null) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function writeJson<T>(key: string, value: T, store: "local" | "session" = "local"): void {
  if (!hasStorage()) return;
  const storage = store === "local" ? window.localStorage : window.sessionStorage;
  storage.setItem(PREFIX + key, JSON.stringify(value));
}

export function removeKey(key: string, store: "local" | "session" = "local"): void {
  if (!hasStorage()) return;
  const storage = store === "local" ? window.localStorage : window.sessionStorage;
  storage.removeItem(PREFIX + key);
}

/** Simulated network latency so loading states are visible in demo mode. */
export function delay(ms = 350): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export function uid(prefix: string): string {
  const random =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().slice(0, 8)
      : Math.random().toString(36).slice(2, 10);
  return `${prefix}-${random}`;
}
