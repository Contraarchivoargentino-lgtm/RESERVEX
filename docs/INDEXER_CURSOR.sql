-- Cursor seguro para reindexación incremental (evita logs duplicados y soporta ventana de reorg)
-- psql "$DATABASE_URL" -f docs/INDEXER_CURSOR.sql

CREATE TABLE IF NOT EXISTS reservex_indexer_cursor (
  chain_id BIGINT PRIMARY KEY,
  last_safe_block BIGINT NOT NULL,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
