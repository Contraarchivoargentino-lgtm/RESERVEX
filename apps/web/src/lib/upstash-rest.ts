/**
 * Cliente mínimo Upstash Redis REST (Edge y Node). Sin dependencias npm.
 * Variables: UPSTASH_REDIS_REST_URL, UPSTASH_REDIS_REST_TOKEN
 */

function baseUrl(): string | null {
  const u = process.env.UPSTASH_REDIS_REST_URL?.replace(/\/$/, "").trim();
  return u || null;
}

function token(): string | null {
  return process.env.UPSTASH_REDIS_REST_TOKEN?.trim() || null;
}

export function isUpstashConfigured(): boolean {
  return Boolean(baseUrl() && token());
}

async function cmd(args: (string | number)[]): Promise<unknown> {
  const host = baseUrl();
  const t = token();
  if (!host || !t) throw new Error("Upstash no configurado");

  const path = args.map((a) => encodeURIComponent(String(a))).join("/");
  const url = `${host}/${path}`;
  const res = await fetch(url, {
    method: "GET",
    headers: { Authorization: `Bearer ${t}` },
    cache: "no-store",
  });
  if (!res.ok) {
    const txt = await res.text().catch(() => "");
    throw new Error(`Upstash ${res.status}: ${txt.slice(0, 200)}`);
  }
  const j = (await res.json()) as { result?: unknown };
  return j.result;
}

export async function upstashGet(key: string): Promise<string | null> {
  const r = await cmd(["get", key]);
  if (r == null || r === false) return null;
  return String(r);
}

export async function upstashSet(key: string, value: string, exSeconds: number): Promise<void> {
  await cmd(["set", key, value, "ex", exSeconds]);
}

export async function upstashDel(key: string): Promise<void> {
  await cmd(["del", key]);
}

export async function upstashIncr(key: string): Promise<number> {
  const r = await cmd(["incr", key]);
  return typeof r === "number" ? r : Number(r);
}

export async function upstashExpire(key: string, seconds: number): Promise<void> {
  await cmd(["expire", key, seconds]);
}
