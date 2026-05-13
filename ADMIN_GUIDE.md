# Guía de administración — ReserveX MVP (testnet)

El panel **Admin** (`/admin/login`) es para operación del protocolo en entornos de prueba. **No simula descentralización plena**: en mainnet futuro las mismas funciones deberían ir detrás de multisig/timelock y gobernanza.

## Acceso

- Variable `RESERVEX_ADMIN_PASSWORD` (ver `web/env.example`). Por defecto en dev: `reservex-admin-dev`.
- Tras login, cookie HttpOnly `rx_admin_session`: token opaco en Redis (Upstash) o JWT firmado (`RESERVEX_ADMIN_SESSION_SECRET`); middleware protege `/admin/*` excepto `/admin/login`.

## Secciones

Pools, tokens, comisiones, tesorería, **riesgo (on-chain)**, **arbitraje/indexer**, API keys (mock), analytics, audit log, **chain ops** (`/app/chain`), **live status** (`/app/live-status`), sistema.

## API protegidas

`GET /api/admin/metrics`, `GET /api/admin/audit-logs`, `POST /api/admin/api-keys` requieren cookie de sesión admin.

## Auditoría

`POST /api/admin/login` y `POST /api/admin/logout` registran entradas en memoria (`audit-log-store`) visibles en `/admin/audit-logs`.
