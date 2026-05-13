#!/usr/bin/env bash
# Arranca Next.js y abre el navegador. Ejecutar desde la raíz del repo (o vía OpenReserveX.command).
set -u

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT/apps/web" || {
  echo "ERROR: no existe $ROOT/apps/web"
  read -r -p "Enter para cerrar…"
  exit 1
}

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

if ! command -v npm >/dev/null 2>&1; then
  echo "ERROR: npm no está en PATH. Instalá Node.js o abrí Terminal desde tu perfil (.zshrc)."
  read -r -p "Enter para cerrar…"
  exit 1
fi

PORT="${PORT:-3010}"
URL="http://127.0.0.1:${PORT}"

echo "ReserveX — raíz del repo: $ROOT"
echo "ReserveX usa el puerto ${PORT} (no 3000) para no mezclarse con otros proyectos Next.js."
echo "Dev server: Turbopack (mucho más rápido que Webpack). Si falla en tu máquina: RESERVEX_NEXT_WEBPACK=1 $0"
echo "Si el repo está en iCloud/Desktop y notás lentitud de disco: exportá RESERVEX_NEXT_DIST_TMP=1 antes de arrancar."
echo "Dejá esta terminal ABIERTA mientras usás la UI; cerrarla detiene el servidor (Chrome: error -102 / conexión rechazada)."

# Evitar proceso Node viejo en el mismo puerto (estado roto: 404 en /_next/static y HTML "missing required error components").
if command -v lsof >/dev/null 2>&1; then
  OLD_PIDS=$(lsof -tiTCP:"${PORT}" -sTCP:LISTEN 2>/dev/null || true)
  if [[ -n "${OLD_PIDS}" ]]; then
    echo "Puerto ${PORT} ocupado (${OLD_PIDS}); se detiene el listener anterior para evitar un Next.js colgado."
    kill ${OLD_PIDS} 2>/dev/null || true
    sleep 1
  fi
fi

if [[ "${RESERVEX_DEV_CLEAN:-}" == "1" ]]; then
  echo "RESERVEX_DEV_CLEAN=1 → borrando build local y caché tmp"
  rm -rf "$ROOT/apps/web/.next"
  (cd "$ROOT/apps/web" && node -e "
    const fs = require('fs'); const p = require('path'); const o = require('os'); const c = require('crypto');
    const t = c.createHash('sha1').update(process.cwd()).digest('hex').slice(0, 14);
    try { fs.rmSync(p.join(o.tmpdir(), 'reservex-next', t), { recursive: true, force: true }); } catch (_) {}
  ")
fi

# Caché de compilación: por defecto .next dentro de web/ (menos fallos 404/500 y rutas no registradas).
# Si el repo está en Desktop/iCloud y querés el build fuera de esa ruta: exportá RESERVEX_NEXT_DIST_TMP=1 antes de este script.
if [[ "${RESERVEX_NEXT_DIST_TMP:-}" == "1" ]]; then
  export RESERVEX_NEXT_DIST_TMP=1
  echo "RESERVEX_NEXT_DIST_TMP=1 → distDir en /tmp (reservá npm run clean si ves chunks rotos)."
fi

if [[ ! -f "$ROOT/deployments/localhost.json" ]]; then
  echo "AVISO: no existe deployments/localhost.json."
  echo "La UI abrirá con mocks. Para modo on-chain local:"
  echo "  1) cd \"$ROOT/contracts\" && npm run node"
  echo "  2) en otra terminal: cd \"$ROOT/contracts\" && npm run deploy:local"
fi

if [[ ! -x "./node_modules/.bin/next" ]]; then
  echo "ERROR: no está Next en apps/web/node_modules. Ejecutá: cd \"$ROOT/apps/web\" && npm install"
  read -r -p "Enter para cerrar…"
  exit 1
fi

# Turbopack (`--turbo`): compilación y HMR mucho más rápidos que Webpack por defecto.
# Si algo falla en tu entorno: RESERVEX_NEXT_WEBPACK=1 ./scripts/start-local.sh
if [[ "${RESERVEX_NEXT_WEBPACK:-}" == "1" ]]; then
  ./node_modules/.bin/next dev -p "${PORT}" &
else
  ./node_modules/.bin/next dev --turbo -p "${PORT}" &
fi
PID=$!

cleanup() {
  kill "${PID}" 2>/dev/null || true
}
trap cleanup EXIT INT TERM

# 1) Esperar HTTP 200 real en / (sin -f, curl considera 404 como “éxito” y abrías el navegador con un Next roto)
READY=0
for i in {1..90}; do
  code="$(curl -sS -o /dev/null --connect-timeout 1 --max-time 2 -w '%{http_code}' "${URL}/" 2>/dev/null || echo 000)"
  if [[ "${code}" == "200" ]]; then
    READY=1
    break
  fi
  sleep 0.5
done

# 2) Evitar abrir el navegador con HTML ya listo pero chunks aún no compilados (síntoma: 404 en /_next/static/...)
CHUNK_READY=0
if [[ "$READY" -eq 1 ]]; then
  CHUNK_URL="${URL}/_next/static/chunks/main-app.js"
  echo "Compilando… esperando chunks en ${CHUNK_URL}"
  for i in {1..180}; do
    if curl -sS -f -o /dev/null --connect-timeout 1 --max-time 4 "${CHUNK_URL}" 2>/dev/null; then
      CHUNK_READY=1
      break
    fi
    sleep 0.5
  done
fi

if [[ "$READY" -eq 1 && "$CHUNK_READY" -eq 1 ]]; then
  echo "Abriendo navegador…"
  open "${URL}" 2>/dev/null || true
elif [[ "$READY" -eq 1 ]]; then
  echo "AVISO: el servidor respondió pero main-app.js no apareció a tiempo (compilación lenta o error de build)."
  echo "Abrí manualmente ${URL} cuando veas \"Ready\" en la consola, o recargá con Cmd+Shift+R."
  open "${URL}" 2>/dev/null || true
else
  echo "AVISO: el servidor no respondió a tiempo en ${URL}. Revisá errores arriba (¿npm install en web?)."
fi

echo "Si la UI muestra 404 en /_next/static o errores de chunks: RESERVEX_DEV_CLEAN=1 bash \"$ROOT/scripts/start-local.sh\" o npm run dev:clean (desde la raíz del repo)."
echo "Si el repo está en Desktop con iCloud, puede corromperse .next: mové el proyecto a ~/Developer o desactivá optimización de almacenamiento para esta carpeta."

echo "Servidor corriendo (PID $PID). Cerrá esta ventana para detenerlo."
wait "${PID}"
