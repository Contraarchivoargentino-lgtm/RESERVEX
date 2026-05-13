# Desplegar ReserveX (Next.js) en Vercel

## Qué “migra” desde Docker y qué no

| Recurso | Con Docker hoy | En Vercel |
|--------|----------------|-----------|
| **UI + API Next** (`apps/web`) | Corrés local `next dev` | **Proyecto Vercel** apuntando a `apps/web` |
| **PostgreSQL** | `infra/docker-compose.yml` (Postgres 16) | **Postgres alojado**: [Vercel Postgres](https://vercel.com/docs/storage/vercel-postgres), [Neon](https://neon.tech), Supabase, etc. Copiás la `DATABASE_URL` (con SSL) en variables de entorno |
| **Indexer** (`apps/indexer`) | Proceso Node + opcional Postgres local | Vercel **no** es un runner 24/7 ideal. Siguen valiendo: Cron Vercel + job serverless, **Railway/Fly/Render**, o tu máquina/CI escribiendo en la misma DB |
| **CDK / Kurtosis** (`chain/cdk`, imágenes `europe-west2-docker.pkg.dev/...`) | Docker para levantar L2 | **Sigue en tu infra de cadena**. Vercel solo sirve la web y llama al **RPC público** (`NEXT_PUBLIC_*`, `RESERVEX_RPC_URL`) |

Conclusión: migrar “todo lo que es Docker” del producto web = **dejar de usar `docker compose` para Postgres local en producción** y usar **Vercel + Postgres gestionado**. Las cadenas y contenedores Polygon/CDK **no** viven en Vercel.

---

## 1. Crear el proyecto en Vercel

1. Importá el repo desde GitHub/GitLab.
2. **Root Directory**: `apps/web` (importante: el monorepo no usa npm workspaces en la raíz; el build es el de esta carpeta).
3. Framework: Next.js (autodetectado).
4. **Build Command**: `npm run build` (default).
5. **Install Command**: `npm install` (default).

El build de producción exige variables válidas (ver `next.config.mjs`): como mínimo `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `NEXT_PUBLIC_RESERVEX_ROUTER`, y sesión admin (Upstash o `RESERVEX_ADMIN_SESSION_SECRET` largo), salvo que uses un flag solo en CI que vos no tengas en Vercel.

---

## 2. Variables de entorno (resumen)

Copiá desde `apps/web/env.example` y completá en **Vercel → Project → Settings → Environment Variables**.

Obligatorias típicas en producción:

- `APP_ENV` / `NEXT_PUBLIC_APP_ENV`: `production`
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`
- `NEXT_PUBLIC_RESERVEX_ROUTER` (y resto de contratos públicos que use la UI)
- `RESERVEX_ADMIN_SESSION_SECRET` (≥16) **o** `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN`
- `RESERVEX_RPC_URL`, `RESERVEX_CHAIN_ID` alineados al despliegue
- `RESERVEX_DEPLOYMENT_PATH` o perfil + artefacto accesible en build/runtime según cómo resuelvas paths (en serverless no hay disco persistente: usá env con direcciones o embebé lo necesario)

**Postgres (reemplazo del Docker Compose):**

- `DATABASE_URL` con SSL, por ejemplo Neon:

  `postgresql://USER:PASS@HOST/neondb?sslmode=require`

En serverless conviene URL **pooler** (Neon “pooled” / parámetros recomendados por el proveedor) para no agotar conexiones.

---

## 3. Esquema de base de datos

Si usás snapshot del indexer en Postgres (`reservex_indexer_snapshot`, etc.), ejecutá en la DB alojada los SQL de:

- `docs/INDEXER_SCHEMA.sql` / `docs/INDEXER_CURSOR.sql` según tu versión

Las API keys en admin pueden usar la misma `DATABASE_URL` (ver `api-key-store`).

---

## 4. Desarrollo local sin Docker

- Podés seguir usando **solo la app** sin Postgres (partes de indexer/pools devolverán 503 o usarán fallback según código).
- Si querés Postgres local sin Docker: instalación nativa de Postgres o otro proveedor gratis.
- El `infra/docker-compose.yml` queda como **opción dev**; no hace falta para Vercel.

---

## 5. Dominio y RPC

- En **Vercel → Domains** enlazá tu dominio; usá HTTPS.
- Ajustá `RESERVEX_API_CORS_ORIGINS` y cabeceras si tenés otro origen consumiendo la API.

El **RPC** de la L2 o testnet debe ser alcanzable desde internet (no `127.0.0.1:8545` en producción).

---

## 6. Checklist rápido pre-deploy

- [ ] Root Directory = `apps/web`
- [ ] Todas las `NEXT_PUBLIC_*` necesarias definidas para **Production**
- [ ] `DATABASE_URL` de proveedor con SSL (si usás features que lean indexer en DB)
- [ ] Sin secretos en el repo; secretos solo en Vercel
- [ ] `npm run build` pasando localmente con las mismas vars críticas

---

## Referencia

- Config mínima en `apps/web/vercel.json`
- Reglas de build estrictas: `apps/web/next.config.mjs`
