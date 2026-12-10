// A very small per-IP limit. It lives in memory, so each serverless instance
// counts separately: it slows abuse down but is not a hard guarantee.
const WINDOW_MS = 60_000;
const MAX_REQUESTS = 10;

const hits = new Map<string, number[]>();

export function isRateLimited(ip: string, now = Date.now()): boolean {
  const recent = (hits.get(ip) ?? []).filter((time) => now - time < WINDOW_MS);
  const limited = recent.length >= MAX_REQUESTS;
  if (!limited) recent.push(now);
  if (hits.size > 1000) hits.clear(); // stop the map growing for ever
  hits.set(ip, recent);
  return limited;
}
