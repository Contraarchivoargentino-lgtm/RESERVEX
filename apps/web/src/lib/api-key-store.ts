import { createHash, randomBytes } from "crypto";
import fs from "fs/promises";
import path from "path";
import type { Pool } from "pg";

export type ApiPlan = "free" | "pro" | "enterprise" | "market_maker";

export type ApiKeyStored = {
  id: string;
  keyHash: string;
  plan: ApiPlan;
  scopes: string[];
  requestsToday: number;
  lastResetDay: string;
};

export type ApiKeyRecord = {
  key: string;
  plan: ApiPlan;
  requestsToday: number;
  rateLimitPerMinute: number;
  scopes: string[];
  id: string;
};

export const PLAN_RATE_LIMIT_PER_MIN: Record<ApiPlan, number> = {
  free: 30,
  pro: 120,
  enterprise: 600,
  market_maker: 2400,
};

/** Ámbitos: read:public, write:build (armado de txs), read:arb (oportunidades). */
export const PLAN_SCOPES: Record<ApiPlan, string[]> = {
  free: ["read:public"],
  pro: ["read:public", "write:build"],
  enterprise: ["read:public", "write:build", "read:arb"],
  market_maker: ["read:public", "write:build", "read:arb"],
};

const LIMITS = PLAN_RATE_LIMIT_PER_MIN;

function hashApiKey(plaintext: string): string {
  return createHash("sha256").update(plaintext, "utf8").digest("hex");
}

function varDir(): string {
  return path.join(process.cwd(), "var");
}

function filePath(): string {
  return path.join(varDir(), "api-keys.json");
}

type FileShape = { keys: ApiKeyStored[] };

let pool: Pool | null = null;

async function getPool(): Promise<Pool | null> {
  const url = process.env.DATABASE_URL?.trim();
  if (!url) return null;
  if (!pool) {
    const imp = await import("pg");
    pool = new imp.default.Pool({ connectionString: url, max: 4 });
  }
  return pool;
}

async function ensurePgTable(p: Pool): Promise<void> {
  await p.query(`
    CREATE TABLE IF NOT EXISTS reservex_web_api_keys (
      id TEXT PRIMARY KEY,
      key_hash TEXT NOT NULL UNIQUE,
      plan TEXT NOT NULL,
      scopes_json TEXT NOT NULL,
      requests_today INT NOT NULL DEFAULT 0,
      last_reset_date DATE NOT NULL DEFAULT CURRENT_DATE,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `);
}

function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

async function resetDailyCounters(rows: ApiKeyStored[]): Promise<ApiKeyStored[]> {
  const d = todayUtc();
  return rows.map((r) => (r.lastResetDay !== d ? { ...r, requestsToday: 0, lastResetDay: d } : r));
}

async function loadFile(): Promise<ApiKeyStored[]> {
  try {
    const raw = await fs.readFile(filePath(), "utf8");
    const j = JSON.parse(raw) as FileShape;
    return resetDailyCounters(Array.isArray(j.keys) ? j.keys : []);
  } catch {
    return [];
  }
}

async function saveFile(keys: ApiKeyStored[]): Promise<void> {
  await fs.mkdir(varDir(), { recursive: true });
  const body: FileShape = { keys };
  await fs.writeFile(filePath(), JSON.stringify(body, null, 2), "utf8");
}

function rowToStored(r: {
  id: string;
  key_hash: string;
  plan: string;
  scopes_json: string;
  requests_today: number;
  last_reset_date: string | Date;
}): ApiKeyStored {
  const day =
    r.last_reset_date instanceof Date
      ? r.last_reset_date.toISOString().slice(0, 10)
      : String(r.last_reset_date).slice(0, 10);
  let scopes: string[] = [];
  try {
    scopes = JSON.parse(r.scopes_json) as string[];
  } catch {
    scopes = [];
  }
  return {
    id: r.id,
    keyHash: r.key_hash,
    plan: r.plan as ApiPlan,
    scopes,
    requestsToday: Number(r.requests_today),
    lastResetDay: day,
  };
}

async function loadPg(): Promise<ApiKeyStored[] | null> {
  const p = await getPool();
  if (!p) return null;
  await ensurePgTable(p);
  const d = todayUtc();
  await p.query(
    `UPDATE reservex_web_api_keys SET requests_today = 0, last_reset_date = $2 WHERE last_reset_date < $1`,
    [d, d],
  );
  const { rows } = await p.query<{
    id: string;
    key_hash: string;
    plan: string;
    scopes_json: string;
    requests_today: number;
    last_reset_date: Date;
  }>(`SELECT id, key_hash, plan, scopes_json, requests_today, last_reset_date FROM reservex_web_api_keys`);
  return rows.map(rowToStored);
}

async function loadAll(): Promise<ApiKeyStored[]> {
  const pgRows = await loadPg();
  if (pgRows !== null) return pgRows;
  return loadFile();
}

export function readApiKeyFromRequest(req: Request): string | null {
  const x = req.headers.get("x-api-key");
  if (x?.trim()) return x.trim();
  const auth = req.headers.get("authorization");
  if (auth?.toLowerCase().startsWith("bearer ")) return auth.slice(7).trim();
  return null;
}

export async function validateApiKeyWithScopes(
  plaintext: string | null,
  requiredScopes: string[],
): Promise<ApiKeyStored | null> {
  if (!plaintext) return null;
  const h = hashApiKey(plaintext);
  const all = await loadAll();
  const rec = all.find((k) => k.keyHash === h);
  if (!rec) return null;
  for (const s of requiredScopes) {
    if (!rec.scopes.includes(s)) return null;
  }
  return rec;
}

export async function resolveRateLimitIdentity(req: Request): Promise<string> {
  const raw = readApiKeyFromRequest(req);
  if (raw) {
    const rec = await validateApiKeyWithScopes(raw, []);
    if (rec) return `k:${rec.id}`;
  }
  const xf = req.headers.get("x-forwarded-for");
  let ip = "unknown";
  if (xf) ip = xf.split(",")[0]?.trim() ?? "unknown";
  else ip = req.headers.get("x-real-ip") ?? "unknown";
  return `ip:${ip}`;
}

export async function issueApiKey(plan: ApiPlan): Promise<ApiKeyRecord> {
  const key = `rx_live_${randomBytes(24).toString("base64url").replace(/=/g, "").slice(0, 36)}`;
  const scopes = [...PLAN_SCOPES[plan]];
  const row: ApiKeyStored = {
    id: randomBytes(12).toString("hex"),
    keyHash: hashApiKey(key),
    plan,
    scopes,
    requestsToday: 0,
    lastResetDay: todayUtc(),
  };

  const p = await getPool();
  if (p) {
    await ensurePgTable(p);
    await p.query(
      `INSERT INTO reservex_web_api_keys (id, key_hash, plan, scopes_json, requests_today, last_reset_date)
       VALUES ($1,$2,$3,$4,0,$5)`,
      [row.id, row.keyHash, plan, JSON.stringify(scopes), row.lastResetDay],
    );
  } else {
    const keys = await loadFile();
    keys.push(row);
    await saveFile(keys);
  }

  return {
    key,
    plan,
    requestsToday: 0,
    rateLimitPerMinute: LIMITS[plan],
    scopes,
    id: row.id,
  };
}

export async function touchApiKey(plaintext: string | null): Promise<ApiKeyRecord | null> {
  if (!plaintext) return null;
  const h = hashApiKey(plaintext);
  const p = await getPool();
  if (p) {
    await ensurePgTable(p);
    const { rows } = await p.query<{
      id: string;
      plan: string;
      scopes_json: string;
      requests_today: number;
      last_reset_date: Date;
    }>(
      `UPDATE reservex_web_api_keys SET requests_today = requests_today + 1 WHERE key_hash = $1
       RETURNING id, plan, scopes_json, requests_today, last_reset_date`,
      [h],
    );
    if (!rows[0]) return null;
    const sc = JSON.parse(rows[0].scopes_json || "[]") as string[];
    return {
      key: plaintext,
      plan: rows[0].plan as ApiPlan,
      requestsToday: rows[0].requests_today,
      rateLimitPerMinute: LIMITS[rows[0].plan as ApiPlan],
      scopes: sc,
      id: rows[0].id,
    };
  }
  let keys = await loadFile();
  keys = await resetDailyCounters(keys);
  const idx = keys.findIndex((k) => k.keyHash === h);
  if (idx < 0) return null;
  keys[idx] = { ...keys[idx]!, requestsToday: keys[idx]!.requestsToday + 1 };
  await saveFile(keys);
  const k = keys[idx]!;
  return {
    key: plaintext,
    plan: k.plan,
    requestsToday: k.requestsToday,
    rateLimitPerMinute: LIMITS[k.plan],
    scopes: k.scopes,
    id: k.id,
  };
}

export async function listApiKeys(): Promise<{ id: string; label: string; keyPreview: string; plan: ApiPlan }[]> {
  const all = await loadAll();
  return all.map((rec) => ({
    id: rec.id,
    label: rec.plan,
    plan: rec.plan,
    keyPreview: `${rec.keyHash.slice(0, 6)}…${rec.keyHash.slice(-4)} (hash)`,
  }));
}

export async function rateLimitMaxForRequest(req: Request, anonymousMax: number): Promise<number> {
  const raw = readApiKeyFromRequest(req);
  if (!raw) return anonymousMax;
  const rec = await validateApiKeyWithScopes(raw, []);
  if (!rec) return anonymousMax;
  return LIMITS[rec.plan];
}
