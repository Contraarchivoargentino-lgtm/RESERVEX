-- Esquema sugerido para indexer PostgreSQL (opcional, Fase 2+)

CREATE TABLE chains (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  chain_id BIGINT NOT NULL,
  explorer_url TEXT
);

CREATE TABLE tokens (
  id SERIAL PRIMARY KEY,
  chain_id INT REFERENCES chains(id),
  address BYTEA NOT NULL,
  symbol TEXT NOT NULL,
  decimals INT NOT NULL,
  category TEXT NOT NULL
);

CREATE TABLE pools (
  id SERIAL PRIMARY KEY,
  chain_id INT REFERENCES chains(id),
  address BYTEA NOT NULL,
  token0_id INT REFERENCES tokens(id),
  token1_id INT REFERENCES tokens(id),
  fee_bps INT NOT NULL
);

CREATE TABLE swaps (
  id BIGSERIAL PRIMARY KEY,
  chain_id INT REFERENCES chains(id),
  pool_id INT REFERENCES pools(id),
  tx_hash BYTEA NOT NULL,
  log_index INT NOT NULL,
  token_in_id INT REFERENCES tokens(id),
  token_out_id INT REFERENCES tokens(id),
  amount_in NUMERIC NOT NULL,
  amount_out NUMERIC NOT NULL,
  block_time TIMESTAMPTZ NOT NULL
);

CREATE TABLE liquidity_events (
  id BIGSERIAL PRIMARY KEY,
  chain_id INT REFERENCES chains(id),
  pool_id INT REFERENCES pools(id),
  tx_hash BYTEA NOT NULL,
  kind TEXT NOT NULL,
  amount0 NUMERIC NOT NULL,
  amount1 NUMERIC NOT NULL,
  liquidity NUMERIC NOT NULL,
  block_time TIMESTAMPTZ NOT NULL
);

CREATE TABLE arbitrage_events (
  id BIGSERIAL PRIMARY KEY,
  chain_id INT REFERENCES chains(id),
  tx_hash BYTEA NOT NULL,
  profit_token_id INT REFERENCES tokens(id),
  profit_amount NUMERIC NOT NULL,
  protocol_fee NUMERIC NOT NULL,
  block_time TIMESTAMPTZ NOT NULL
);

CREATE TABLE treasury_events (
  id BIGSERIAL PRIMARY KEY,
  chain_id INT REFERENCES chains(id),
  token_id INT REFERENCES tokens(id),
  fund TEXT NOT NULL,
  amount NUMERIC NOT NULL,
  direction TEXT NOT NULL,
  tx_hash BYTEA,
  block_time TIMESTAMPTZ NOT NULL
);

CREATE TABLE api_keys (
  id SERIAL PRIMARY KEY,
  key TEXT UNIQUE NOT NULL,
  plan TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE api_usage (
  id BIGSERIAL PRIMARY KEY,
  api_key_id INT REFERENCES api_keys(id),
  endpoint TEXT NOT NULL,
  ts TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE risk_flags (
  id SERIAL PRIMARY KEY,
  pool_id INT REFERENCES pools(id),
  flag TEXT NOT NULL,
  severity INT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE protocol_metrics (
  id SERIAL PRIMARY KEY,
  chain_id INT REFERENCES chains(id),
  ts TIMESTAMPTZ NOT NULL,
  tvl_usd NUMERIC,
  volume_24h_usd NUMERIC
);

CREATE TABLE audit_logs (
  id BIGSERIAL PRIMARY KEY,
  actor TEXT,
  action TEXT NOT NULL,
  payload JSONB,
  ts TIMESTAMPTZ DEFAULT NOW()
);
