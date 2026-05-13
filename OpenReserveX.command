#!/bin/bash
# Doble clic: arranca Next en :3010 (puerto libre + espera chunks + abre navegador).
# Dejá la terminal ABIERTA. Si la UI queda rota: RESERVEX_DEV_CLEAN=1 al ejecutar, o npm run dev:clean.
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)" || exit 1
cd "$SCRIPT_DIR" || exit 1

export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

# Por defecto NO borramos .next en cada apertura (evita carreras HMR + caché webpack rota).
# Forzá limpieza con: RESERVEX_DEV_CLEAN=1 (o variable en la línea de abajo).
# export RESERVEX_DEV_CLEAN=1

exec bash "$SCRIPT_DIR/scripts/start-local.sh"
