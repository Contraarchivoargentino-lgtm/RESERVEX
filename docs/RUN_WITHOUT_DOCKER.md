# Desarrollo y producción sin Docker obligatorio

ReserveX puede correr **sin** `docker compose`: la web (`apps/web`) en **Vercel**, Postgres en **Neon o Supabase** (URL pooled), Redis vía **Upstash**, y el **indexer** como proceso persistente en **Render** (u otro PaaS). Docker queda **opcional** (Postgres local o CDK).

## Mapa de responsabilidades

| Capa | Dónde | Variables clave |
|------|--------|------------------|
| **Web + API Next** | Vercel (`apps/web`, root `apps/web`) | `NEXT_PUBLIC_*`, `APP_ENV`, `RESERVEX_RPC_URL`, `RESERVEX_DEPLOYMENT_URL` o `RESERVEX_DEPLOYMENT_JSON` |
| **Postgres** | Neon / Supabase / RDS | `DATABASE_URL` (con `sslmode=require`; URL **pooled** en serverless) |
| **Redis / rate limit / sesión** | Upstash | `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` (+ `RESERVEX_ADMIN_SESSION_SECRET` alternativa) |
| **Indexer + workers** | Render / Fly / Railway / VPS | Mismo `DATABASE_URL`, `RESERVEX_RPC_URL`, `RESERVEX_DEPLOYMENT_*` que el indexer espera |
| **Express opcional** | Render (si lo usás) | `apps/api` — mismo patrón de env y deployment |
| **Cadena CDK / Kurtosis** | Máquina o servidor aparte | No va a Vercel; ver `docs/CDK_DEPLOYMENT.md`, `Makefile` |

## Postgres sin Docker Compose

1. Creá proyecto en [Neon](https://neon.tech) o [Supabase](https://supabase.com) (Postgres).
2. Copiá la connection string **pooled** (Neon: “Pooled connection”; Supabase: pooler en dashboard).
3. Aplicá esquemas si usás tablas del indexer: `docs/INDEXER_SCHEMA.sql`, `docs/INDEXER_CURSOR.sql`, `docs/INDEXER_SNAPSHOT.sql` según corresponda.
4. En `apps/web/.env.local` (dev) y en Vercel (prod): `DATABASE_URL=postgresql://...?sslmode=require`

`infra/docker-compose.yml` sigue disponible para **dev** si querés Postgres en un comando.

## Deployment JSON en Vercel (sin `deployments/` en disco)

En serverless **no** hay el monorepo completo. Elegí una de:

- **`RESERVEX_DEPLOYMENT_URL`**: URL HTTPS pública (o privada con token en query solo si aceptás el riesgo) al JSON de deployment.
- **`RESERVEX_DEPLOYMENT_JSON`**: el JSON inline (útil en CI; cuidado con límites de tamaño del proveedor de env).

Si no definís ninguna, Next intenta leer `deployments/*.json` vía `RESERVEX_DEPLOYMENT_PATH` / `RESERVEX_DEPLOYMENT_PROFILE` (válido en build estático o runner con disco).

Detalle: `docs/VERCEL_DEPLOY.md`.

## Indexer en Render

Ver **`docs/RENDER_INDEXER.md`**.

## Upstash

Ya integrado en `apps/web` para rate limit y sesiones admin (REST). Variables: `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`. Ver `apps/web/env.example`.

## Comandos locales (sin Docker)

```bash
cd apps/web && npm install && npm run dev:reservex
```

Opcional Postgres local: `docker compose -f infra/docker-compose.yml up -d` **o** solo `DATABASE_URL` remoto incluso en dev.

## Cadena / CDK

Seguí usando `make chain-up` / Kurtosis donde corresponda; es **entorno avanzado** y no sustituye el deploy de la web. No se elimina Docker del stack CDK.
