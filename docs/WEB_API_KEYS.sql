-- Claves API ReserveX (Next.js /api). Opcional si usás DATABASE_URL en web.
-- El proceso crea la tabla automáticamente; este SQL es referencia operativa.

CREATE TABLE IF NOT EXISTS reservex_web_api_keys (
  id TEXT PRIMARY KEY,
  key_hash TEXT NOT NULL UNIQUE,
  plan TEXT NOT NULL,
  scopes_json TEXT NOT NULL,
  requests_today INT NOT NULL DEFAULT 0,
  last_reset_date DATE NOT NULL DEFAULT CURRENT_DATE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
