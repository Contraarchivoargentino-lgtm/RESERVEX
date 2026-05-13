# Indexer (`apps/indexer`) en Render

El indexer **no** debe correr en Vercel: es un proceso **persistente** (bucle, RPC, escritura a Postgres o JSON).

## Servicio sugerido (Render)

1. **New → Web Service** (o **Background Worker** si Render lo ofrece en tu plan).
2. Conectá el mismo repo GitHub; **Root Directory**: `apps/indexer` (o build desde raíz con `cd apps/indexer && npm ci && npm run …`).
3. **Build command**: `npm ci` (o `npm install`).
4. **Start command**:
   - Una corrida: `npm run index:local` (según perfil).
   - Loop continuo: `npm run start:loop` (variable `INDEXER_LOOP=1` ya en script).
5. **Environment**: copiá del mismo `.env` que uses para cadena:
   - `DATABASE_URL` (pooled, SSL)
   - `RESERVEX_RPC_URL` / `INDEXER_RPC_URL` según `apps/indexer` lea
   - `RESERVEX_DEPLOYMENT_PROFILE` o `RESERVEX_DEPLOYMENT_PATH` / URL si añadís soporte en indexer (hoy lee paths del monorepo; alinear con deploy que escriba snapshot en DB).

## Cron en Render

Para indexado periódico en lugar de 24/7: **Cron Job** que ejecute un script corto (`tsx src/index.ts` con flags de “una pasada”) si el código lo soporta; revisá `apps/indexer/package.json`.

## Conexión con la web en Vercel

La web lee el snapshot vía **`DATABASE_URL`** (`reservex_indexer_snapshot`) o fallback a `apps/indexer/data/indexed-state.json` (solo monorepo local). En producción: **siempre Postgres** con el indexer escribiendo allí.

## Express `apps/api`

Si seguís necesitando el servicio Express (`:4000`), desplegalo en otro **Web Service** en Render con `apps/api`; CORS y URLs documentadas en `README.md` / `ENTERPRISE_API_GUIDE.md`.
