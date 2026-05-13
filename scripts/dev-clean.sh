#!/usr/bin/env bash
# Mata :3010, borra .next del repo y el distDir temporal (evita chunks rotos tipo ./8948.js).
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

if command -v lsof >/dev/null 2>&1; then
  lsof -tiTCP:3010 -sTCP:LISTEN 2>/dev/null | xargs kill 2>/dev/null || true
fi

cd "$ROOT/apps/web"
rm -rf .next
node -e "
const fs = require('fs');
const p = require('path');
const o = require('os');
const c = require('crypto');
const t = c.createHash('sha1').update(process.cwd()).digest('hex').slice(0, 14);
const d = p.join(o.tmpdir(), 'reservex-next', t);
try { fs.rmSync(d, { recursive: true, force: true }); } catch (_) {}
"
exec npm run dev:reservex
