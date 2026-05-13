import fs from "node:fs";
import path from "node:path";
import type { IndexedPoolLike } from "@/lib/routing-from-indexed";

/**
 * Snapshot del indexer: primero Postgres (`DATABASE_URL`), típicamente **pooled** (Neon / Supabase / Vercel Postgres).
 * Fallback: `apps/indexer/data/indexed-state.json` en monorepo local (sin Docker obligatorio si no usás esa ruta).
 */

export type IndexedState = {
  indexedAt: string;
  chainId: number;
  latestBlock: string;
  confirmedSafeBlock?: string;
  indexerConfig?: Record<string, unknown>;
  poolRegistry?: Record<string, unknown>;
  pools: Array<IndexedPoolLike & Record<string, unknown>>;
  metrics: Record<string, number>;
  swaps: Array<Record<string, unknown>>;
  liquidityEvents: Array<Record<string, unknown>>;
  treasuryEvents: Array<{ token?: string; amount?: string; fund?: string; txHash?: string }>;
};

function fileSnapshotPath() {
  return path.resolve(process.cwd(), "..", "..", "apps", "indexer", "data", "indexed-state.json");
}

export async function readIndexedState(): Promise<IndexedState | null> {
  const dbUrl = process.env.DATABASE_URL;
  const chainIdEnv = process.env.RESERVEX_CHAIN_ID?.trim();

  if (dbUrl) {
    try {
      const { Client } = await import("pg");
      const client = new Client({ connectionString: dbUrl });
      await client.connect();
      try {
        const r = chainIdEnv
          ? await client.query(
              "SELECT payload FROM reservex_indexer_snapshot WHERE chain_id = $1 ORDER BY updated_at DESC LIMIT 1",
              [Number(chainIdEnv)],
            )
          : await client.query("SELECT payload FROM reservex_indexer_snapshot ORDER BY updated_at DESC LIMIT 1");
        if (r.rows[0]?.payload) return r.rows[0].payload as IndexedState;
      } finally {
        await client.end();
      }
    } catch (e) {
      console.error("[readIndexedState] PostgreSQL:", e);
    }
  }

  const file = fileSnapshotPath();
  if (!fs.existsSync(file)) return null;
  const j = JSON.parse(fs.readFileSync(file, "utf8")) as IndexedState;
  if (chainIdEnv && Number(j.chainId) !== Number(chainIdEnv)) return null;
  return j;
}
