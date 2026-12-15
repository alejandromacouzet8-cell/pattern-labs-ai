// lib/server/rate-limit.ts
// Límite de peticiones en memoria (por instancia). Es una primera barrera barata contra abuso
// del análisis gratis; la barrera fuerte se configura en Vercel Firewall (ver docs/PLAYBOOK.md).
import { createHash } from "crypto";

type Bucket = { count: number; resetAt: number };
const buckets = new Map<string, Bucket>();
const MAX_KEYS = 5000;

export type RateResult = { ok: boolean; remaining: number; retryAfterSec: number };

export function rateLimit(key: string, limit: number, windowMs: number, now = Date.now()): RateResult {
  const b = buckets.get(key);
  if (!b || b.resetAt <= now) {
    if (buckets.size >= MAX_KEYS) {
      for (const [k, v] of buckets) if (v.resetAt <= now) buckets.delete(k);
      if (buckets.size >= MAX_KEYS) buckets.clear();
    }
    buckets.set(key, { count: 1, resetAt: now + windowMs });
    return { ok: true, remaining: limit - 1, retryAfterSec: 0 };
  }
  if (b.count >= limit) {
    return { ok: false, remaining: 0, retryAfterSec: Math.ceil((b.resetAt - now) / 1000) };
  }
  b.count += 1;
  return { ok: true, remaining: limit - b.count, retryAfterSec: 0 };
}

/** IP del cliente detrás de Vercel, convertida a un hash corto (no guardamos la IP). */
export function clientKey(req: Request): string {
  const h = req.headers;
  const ip =
    h.get("x-real-ip") ||
    (h.get("x-forwarded-for") || "").split(",")[0].trim() ||
    h.get("x-vercel-forwarded-for") ||
    "unknown";
  return createHash("sha256").update(ip).digest("hex").slice(0, 20);
}

export function __resetRateLimitForTests(): void {
  buckets.clear();
}
