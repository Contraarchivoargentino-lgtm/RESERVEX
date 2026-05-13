import fs from "node:fs";
import path from "node:path";
import pg from "pg";
import { writeJsonAtomic, withRetries } from "./atomic-json.js";

export type IndexerSnapshot = Record<string, unknown>;

const root = path.resolve(process.cwd(), "..", "..");

export async function loadPreviousSnapshot(chainId: number): Promise<IndexerSnapshot | null> {
  const url = process.env.DATABASE_URL;
  if (url) {
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    try {
      const r = await client.query(
        "SELECT payload FROM reservex_indexer_snapshot WHERE chain_id = $1 ORDER BY updated_at DESC LIMIT 1",
        [chainId],
      );
      if (r.rows[0]?.payload) return r.rows[0].payload as IndexerSnapshot;
    } finally {
      await client.end();
    }
  }

  const fallback = process.env.RESERVEX_INDEXER_OUT ?? path.join(root, "apps", "indexer", "data");
  const f = path.join(fallback, "indexed-state.json");
  if (!fs.existsSync(f)) return null;
  try {
    const j = JSON.parse(fs.readFileSync(f, "utf8")) as IndexerSnapshot;
    if (Number(j.chainId) === chainId) return j;
  } catch {
    /* ignore */
  }
  return null;
}

export async function loadCursor(chainId: number): Promise<bigint | null> {
  const url = process.env.DATABASE_URL;
  if (!url) return null;
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  try {
    const r = await client.query("SELECT last_safe_block FROM reservex_indexer_cursor WHERE chain_id = $1", [chainId]);
    const v = r.rows[0]?.last_safe_block;
    return v != null ? BigInt(v) : null;
  } finally {
    await client.end();
  }
}

export async function saveCursor(chainId: number, lastSafeBlock: bigint): Promise<void> {
  const url = process.env.DATABASE_URL;
  if (!url) return;
  try {
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    try {
      await client.query(
        `INSERT INTO reservex_indexer_cursor (chain_id, last_safe_block, updated_at)
         VALUES ($1, $2, NOW())
         ON CONFLICT (chain_id) DO UPDATE SET last_safe_block = EXCLUDED.last_safe_block, updated_at = NOW()`,
        [chainId, lastSafeBlock.toString()],
      );
    } finally {
      await client.end();
    }
  } catch (e) {
    console.warn("[saveCursor] ¿Aplicaste docs/INDEXER_CURSOR.sql?", e);
  }
}

export async function persistSnapshot(chainId: number, state: unknown): Promise<void> {
  const url = process.env.DATABASE_URL;
  const outDir = process.env.RESERVEX_INDEXER_OUT ?? path.join(root, "apps", "indexer", "data");
  fs.mkdirSync(outDir, { recursive: true });
  const outFile = path.join(outDir, "indexed-state.json");
  await withRetries(async () => {
    writeJsonAtomic(outFile, state, { backup: true });
  });

  if (url) {
    const client = new pg.Client({ connectionString: url });
    await client.connect();
    try {
      await client.query("DELETE FROM reservex_indexer_snapshot WHERE chain_id = $1", [chainId]);
      await client.query("INSERT INTO reservex_indexer_snapshot (chain_id, payload) VALUES ($1, $2::jsonb)", [
        chainId,
        JSON.stringify(state),
      ]);
      console.log(`PostgreSQL snapshot chain ${chainId} OK`);
    } finally {
      await client.end();
    }
  }
}
