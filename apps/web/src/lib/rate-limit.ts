import { isUpstashConfigured, upstashIncr, upstashExpire } from "@/lib/upstash-rest";

const buckets = new Map<string, { n: number; start: number }>();

function rateLimitMemory(key: string, max: number, windowMs: number): boolean {
  const now = Date.now();
  const b = buckets.get(key);
  if (!b || now - b.start > windowMs) {
    buckets.set(key, { n: 1, start: now });
    return true;
  }
  if (b.n >= max) return false;
  b.n += 1;
  return true;
}

async function rateLimitUpstash(key: string, max: number, windowSec: number): Promise<boolean> {
  const k = `rl2:${key}`;
  const n = Number(await upstashIncr(k));
  if (n === 1) {
    await upstashExpire(k, windowSec).catch(() => {});
  }
  return n <= max;
}

/**
 * Rate limit por ventana fija. Con UPSTASH_* usa Redis (multi-instancia); si no, memoria del proceso.
 */
export async function rateLimit(key: string, max = 120, windowMs = 60_000): Promise<boolean> {
  if (isUpstashConfigured()) {
    const sec = Math.max(1, Math.ceil(windowMs / 1000));
    return rateLimitUpstash(key, max, sec);
  }
  return rateLimitMemory(key, max, windowMs);
}

export function clientIp(req: Request): string {
  const xf = req.headers.get("x-forwarded-for");
  if (xf) return xf.split(",")[0]?.trim() ?? "unknown";
  return req.headers.get("x-real-ip") ?? "unknown";
}

/** Combina identidad (API key o IP) y techo de peticiones según plan. */
export async function rateLimitForRequest(
  req: Request,
  prefix: string,
  anonymousMax: number,
  windowMs = 60_000,
): Promise<boolean> {
  const { resolveRateLimitIdentity, rateLimitMaxForRequest } = await import("@/lib/api-key-store");
  const id = await resolveRateLimitIdentity(req);
  const max = await rateLimitMaxForRequest(req, anonymousMax);
  return rateLimit(`${prefix}:${id}`, max, windowMs);
}
