-- Snapshot JSON para API ReserveX (indexer → PostgreSQL)
-- Aplicar: psql "$DATABASE_URL" -f docs/INDEXER_SNAPSHOT.sql

CREATE TABLE IF NOT EXISTS reservex_indexer_snapshot (
  id SERIAL PRIMARY KEY,
  chain_id BIGINT NOT NULL,
  payload JSONB NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_reservex_snapshot_chain ON reservex_indexer_snapshot (chain_id, updated_at DESC);
