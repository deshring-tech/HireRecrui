import { NextRequest, NextResponse } from "next/server";

// Rate limiting with two backends:
//
//   Upstash Redis — shared across every serverless instance, so the limit is real.
//   In-memory     — per-instance fallback for local dev, or if Redis is unreachable.
//
// Vercel runs many short-lived instances, so the in-memory map alone counts only the
// hits that happen to land on the same one: an attacker spreading requests gets far
// more than the stated limit. Set UPSTASH_REDIS_REST_URL and UPSTASH_REDIS_REST_TOKEN
// to make it count properly.

const UPSTASH_TIMEOUT_MS = 1500;

const hits = new Map<string, number[]>();

function clientKey(req: NextRequest, bucket: string): string {
  const fwd = req.headers.get("x-forwarded-for");
  const ip = (fwd ? fwd.split(",")[0] : "") || req.headers.get("x-real-ip") || "local";
  return `${bucket}:${ip.trim()}`;
}

function tooMany(windowMs: number): NextResponse {
  const retryAfter = Math.ceil(windowMs / 1000);
  return NextResponse.json(
    { error: "Too many requests. Please slow down and try again shortly." },
    { status: 429, headers: { "Retry-After": String(retryAfter) } }
  );
}

function overLimitInMemory(key: string, limit: number, windowMs: number): boolean {
  const now = Date.now();
  const windowStart = now - windowMs;

  const recent = (hits.get(key) || []).filter((t) => t > windowStart);
  recent.push(now);
  hits.set(key, recent);

  // Opportunistic cleanup so the map doesn't grow unbounded.
  if (hits.size > 5000) {
    for (const [k, times] of hits) {
      if (times.every((t) => t <= windowStart)) hits.delete(k);
    }
  }

  return recent.length > limit;
}

// Fixed window: the key carries the window number, so an expired window is a new key
// and old ones fall out on their own. Returns null when Redis can't answer, which
// lets the caller fall back rather than lock everyone out.
async function overLimitRedis(key: string, limit: number, windowMs: number): Promise<boolean | null> {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;

  const windowKey = `rl:${key}:${Math.floor(Date.now() / windowMs)}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), UPSTASH_TIMEOUT_MS);

  try {
    const res = await fetch(`${url.replace(/\/$/, "")}/pipeline`, {
      method: "POST",
      headers: { authorization: `Bearer ${token}`, "content-type": "application/json" },
      body: JSON.stringify([
        ["INCR", windowKey],
        // Expire a little after the window ends, so a clock skew can't leave it hanging.
        ["PEXPIRE", windowKey, String(windowMs + 1000)],
      ]),
      cache: "no-store",
      signal: controller.signal,
    });

    if (!res.ok) throw new Error(`HTTP ${res.status}`);

    const body = (await res.json()) as { result?: unknown; error?: string }[];
    const count = Number(body?.[0]?.result);
    if (!Number.isFinite(count)) throw new Error("unexpected INCR reply");

    return count > limit;
  } catch (err) {
    // Never let the limiter take the app down with it.
    console.error("[rateLimit] Redis unavailable, falling back to in-memory:", (err as Error).message);
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Returns a 429 response if over the limit, otherwise null (proceed).
export async function rateLimit(
  req: NextRequest,
  opts: { bucket: string; limit: number; windowMs: number }
): Promise<NextResponse | null> {
  const key = clientKey(req, opts.bucket);

  const viaRedis = await overLimitRedis(key, opts.limit, opts.windowMs);
  if (viaRedis !== null) return viaRedis ? tooMany(opts.windowMs) : null;

  return overLimitInMemory(key, opts.limit, opts.windowMs) ? tooMany(opts.windowMs) : null;
}
