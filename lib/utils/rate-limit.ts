const hits = new Map<string, { count: number; ts: number }>();
const WINDOW_MS = 60_000; // 1 min
const MAX = 60; // 60 req/min per user

export function rateLimit(key: string) {
  const now = Date.now();
  const rec = hits.get(key);
  if (!rec) {
    hits.set(key, { count: 1, ts: now });
    return true;
  }
  if (now - rec.ts > WINDOW_MS) {
    hits.set(key, { count: 1, ts: now });
    return true;
  }
  if (rec.count >= MAX) return false;
  rec.count++;
  return true;
}
