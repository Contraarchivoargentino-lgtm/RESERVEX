# Checklist deploy Vercel (`apps/web`)

**Proyecto en Vercel:** team `agustin-s-projects6`, dashboard [project-64pcz](https://vercel.com/agustin-s-projects6/project-64pcz) (variables, Git, dominios, deployments).

---

## Configuración exacta en Vercel (dashboard → Settings → General / Build)

| Campo | Valor |
|-------|--------|
| **Root Directory** | `apps/web` |
| **Framework Preset** | Next.js |
| **Install Command** | `npm install` (default; coincide con `vercel.json`) |
| **Build Command** | `npm run build` (default; coincide con `vercel.json`) |
| **Output Directory** | *(vacío / no sobreescribir — usa el default de Next en Vercel)* |

Deploy automático: con el repo ya enlazado en GitHub, cada push a la rama de producción (y previews según tu config) dispara build con esta raíz.

### Variables mínimas **sin Upstash** y **sin** `DATABASE_URL`

El build de Vercel **no** lee Postgres. Sin Upstash, `next.config.mjs` exige **`RESERVEX_ADMIN_SESSION_SECRET`** (≥ 16 caracteres). No definas `UPSTASH_REDIS_REST_URL` / `UPSTASH_REDIS_REST_TOKEN` si no los usás.

`DATABASE_URL` es **opcional** para el primer deploy: el build pasa sin ella; rutas que lean el snapshot del indexer pueden responder 503 o vacío hasta FASE indexer + Supabase.

Para que `/api/deployment/status` y el deployment en servidor funcionen **sin** carpeta `deployments/` en el runner, definí **`RESERVEX_DEPLOYMENT_URL`** (recomendado) o **`RESERVEX_DEPLOYMENT_JSON`**. Orden de carga en código: env JSON → URL → archivo local (`server-deployment-load.ts`).

---

## FASE 1 — `apps/web` lista para Vercel (verificación)

**Objetivo:** build reproducible con Root Directory `apps/web`, sin depender de `deployments/` en disco en serverless, health y deployment status verificables.

| Verificación | Estado / nota |
|--------------|----------------|
| Root Directory | `apps/web` (monorepo). |
| `vercel.json` | `framework: nextjs`, `npm install` + `npm run build`. |
| `next.config.mjs` | Exige en **production build**: WC project id (≥8), router `0x` válido, y **o bien** Upstash **o** `RESERVEX_ADMIN_SESSION_SECRET` (≥16). *Sin Upstash:* solo el secreto admin. |
| Handlers API | No importan `node:fs`; deployment vía `loadDeploymentJsonObject()` (env → URL → archivo). |
| `/api/deployment/status` | OK con `RESERVEX_DEPLOYMENT_JSON` o `RESERVEX_DEPLOYMENT_URL` (`data.loadKind`: `json_env` \| `url`). |
| `/api/health` | `?probe=liveness` → 200 siempre; health completo puede ser 503 sin RPC/deployment. |

### Cómo cargar variables en Vercel (pasos)

1. Proyecto → **Settings** → **Environment Variables**.
2. Por cada variable: **Key**, **Value**, marcá **Production** (y **Preview** / **Development** si aplica).
3. **Save**. Los deploys nuevos toman los valores; a veces hace falta **Redeploy** sin cache tras un cambio grande.
4. **No** subas `SKIP_PRODUCTION_ENV_CHECK=1` a Production.

### Variables que **tenés que cargar vos** en el dashboard

Son las mismas de la tabla más abajo; como mínimo para que el **build** de Vercel pase: bloque “Obligatorias en producción (build)” + en runtime lo necesario para que `/api/health` completo y las rutas on-chain respondan: `RESERVEX_RPC_URL`, `RESERVEX_CHAIN_ID`, `RESERVEX_DEPLOYMENT_URL` (o JSON), `APP_ENV` / `NEXT_PUBLIC_APP_ENV`, y el resto de `NEXT_PUBLIC_*` de contratos que use la UI.

### Comandos locales de verificación (antes de confiar en el deploy)

```bash
cd apps/web
npm ci
npm run typecheck
npm run lint
# Build “como Vercel” (sustituí valores reales):
export NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID="tu_id_real"
export NEXT_PUBLIC_RESERVEX_ROUTER="0x…"
export RESERVEX_ADMIN_SESSION_SECRET="secreto_de_al_menos_16_chars"
# opcional runtime: RESERVEX_DEPLOYMENT_URL, RESERVEX_RPC_URL, RESERVEX_CHAIN_ID
npm run build
```

### Rutas a probar en **Preview** / Production

| Ruta | Criterio |
|------|----------|
| `GET /api/health?probe=liveness` | 200 |
| `GET /api/deployment/status` | 200 o 422 según JSON; `data.loadKind` `url` o `json_env` en Vercel |
| `GET /api/runtime` | 200 |
| `GET /api/tokens` | 200 si deployment OK |
| `GET /` | 200 |
| `GET /app/dashboard` | Carga UI |

---

## Antes de importar el proyecto

- [ ] Repo en GitHub con `apps/web` en la raíz del monorepo (sin workspaces npm en raíz: Vercel usa **Root Directory** `apps/web`).
- [ ] Variables de entorno listas (tabla abajo).
- [ ] JSON de deployment accesible: **`RESERVEX_DEPLOYMENT_URL`** (recomendado) o **`RESERVEX_DEPLOYMENT_JSON`**; el disco `deployments/` **no** existe en el runner serverless por defecto.

## En Vercel (dashboard)

1. Abrí el proyecto [project-64pcz](https://vercel.com/agustin-s-projects6/project-64pcz). Si el repo aún no está conectado: **Connect Git** / importar desde ahí.
2. **Root Directory**: `apps/web`.
3. **Framework Preset**: Next.js (auto).
4. **Build Command**: `npm run build` (coincide con `vercel.json`).
5. **Install Command**: `npm install`.
6. **Environment Variables**: pegar todas las de producción (Production + Preview si aplica).
7. Primer deploy: revisar **Build Logs**; si falla, suele ser `next.config.mjs` (WalletConnect / router / sesión admin).

## Después del deploy

| Ruta | Qué validar |
|------|-------------|
| `GET /api/health?probe=liveness` | **200** siempre; no requiere Postgres ni deployment completo. |
| `GET /api/health` | **200** si deployment + RPC + políticas OK; **503** si falta algo (comportamiento intencional). |
| `GET /api/deployment/status` | `data.loadKind`: `file` \| `json_env` \| `url`; `source` coherente. |
| `GET /api/runtime` | Entorno y advertencias. |
| `GET /` | Home carga. |
| `GET /app/dashboard` | App shell (sin indexer puede haber datos parciales). |

---

## Tabla de variables (Vercel)

### Obligatorias en **producción** (falla el *build* si faltan — ver `next.config.mjs`)

| Variable | Ámbito | Notas |
|----------|--------|--------|
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Pública | ≥ 8 caracteres típicamente. |
| `NEXT_PUBLIC_RESERVEX_ROUTER` | Pública | Dirección `0x` + 40 hex. |
| `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` | Privada | **O** en lugar de ambas: `RESERVEX_ADMIN_SESSION_SECRET` (≥ 16 caracteres). |

### Obligatorias en **runtime** para que la app sea “útil” (el build puede pasar si solo cumplís lo de arriba con placeholders en Preview — no recomendado)

| Variable | Ámbito | Notas |
|----------|--------|--------|
| `RESERVEX_RPC_URL` | Privada | RPC HTTPS alineado a la red. |
| `RESERVEX_CHAIN_ID` | Privada | Coincide con el chain del RPC. |
| `RESERVEX_DEPLOYMENT_URL` **o** `RESERVEX_DEPLOYMENT_JSON` | Privada | En Vercel casi siempre **URL** al JSON; sin esto el archivo local no está. |
| `APP_ENV` + `NEXT_PUBLIC_APP_ENV` | Mixta | Alinear: `production` (o `testnet`). |

### Públicas `NEXT_PUBLIC_*` típicas (contratos / red cliente)

| Variable | Uso |
|----------|-----|
| `NEXT_PUBLIC_RESERVEX_FACTORY`, `..._TREASURY`, `..._FEE_MANAGER`, `..._RISK_MANAGER`, `..._ARB_EXECUTOR` | Direcciones en cliente y servidor. |
| `NEXT_PUBLIC_RESERVEX_CDK_RPC_URL`, `NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID` | Solo si usás L2 CDK en wallet. |
| `NEXT_PUBLIC_RESERVEX_DATA_SOURCE` | `onchain` en prod. |
| `NEXT_PUBLIC_TOKEN_*`, `NEXT_PUBLIC_DECIMALS_*` | Tokens en UI. |

### Opcionales (recomendadas en prod)

| Variable | Uso |
|----------|-----|
| `DATABASE_URL` | Postgres pooled (Neon/Supabase); indexer **no** migrado aún: pools/treasury pueden responder 503 sin DB — **no** bloquea `/api/health?probe=liveness`. |
| `RESERVEX_API_CORS_ORIGINS` | Orígenes externos a la API. |
| `RESERVEX_ENABLE_HSTS` | `1` detrás de HTTPS. |
| `RESERVEX_DEPLOYMENT_PATH` / `RESERVEX_DEPLOYMENT_PROFILE` | Solo si el build incluye `deployments/` (no típico en Vercel puro). |

### Solo desarrollo / CI

| Variable | Uso |
|----------|-----|
| `SKIP_PRODUCTION_ENV_CHECK=1` | Solo CI o build local sin WC/router/sesión. **No** en Vercel Production. |
| `RESERVEX_ADMIN_PASSWORD` | Login admin MVP en dev. |
| `RESERVEX_DISABLE_CSP=1` | Debug local. |

---

## Comandos exactos (local, antes de subir)

```bash
cd "/ruta/al/repo/apps/web"
npm ci
# Simular producción (debe pasar antes de confiar en Vercel):
export NODE_ENV=production
export NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID="tu_id_de_al_menos_8_chars"
export NEXT_PUBLIC_RESERVEX_ROUTER="0x0000000000000000000000000000000000000001"
export RESERVEX_ADMIN_SESSION_SECRET="dev-secret-at-least-16"
export RESERVEX_DEPLOYMENT_URL="https://…/deployment.json"
export RESERVEX_RPC_URL="https://…"
export RESERVEX_CHAIN_ID="8453"
npm run build
```

Para iterar sin exigir prod completa:

```bash
SKIP_PRODUCTION_ENV_CHECK=1 npm run build
```

---

## `vercel.json`

Ubicación: `apps/web/vercel.json`. Contiene `framework`, `installCommand`, `buildCommand` — **correcto** para Root Directory `apps/web`. La raíz del repo en Git no necesita otro `vercel.json` si el proyecto en dashboard apunta a `apps/web`.

---

## Riesgos restantes

1. **Tamaño de `RESERVEX_DEPLOYMENT_JSON`**: límites del plan Vercel en variables.
2. **URL pública del JSON**: si es pública, cualquiera lee addresses; mitigar con URL firmada o bucket privado + fetch server-side con token (mejora futura).
3. **`/api/health` sin `?probe=liveness`**: puede ser **503** sin deployment/RPC — usar **liveness** en balanceadores / UptimeRobot hasta que todo esté verde.
4. **Rutas que leen indexer** (`/api/pools`, quote con indexer path): sin `DATABASE_URL` + indexer pueden fallar; **esperado** hasta fase indexer.

---

## Rutas API sin `fs` directo en handlers

Las rutas bajo `src/app/api/**/route.ts` no importan `node:fs` directamente; deployment pasa por `server-deployment-load.ts` (fetch / env / archivo).
