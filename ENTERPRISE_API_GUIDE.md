# Guía API empresarial — ReserveX

La **ReserveX API** expone cotizaciones, rutas y construcción de calldata para integraciones **no custodiales**. La contraparte firma siempre con su propia infraestructura.

## Áreas

- UI: `/enterprise` (landing, panel, documentación interactiva, market maker mock, webhooks mock). **Los botones de demo** (p. ej. rotación de clave simulada) están etiquetados como *futuro* en UI; las claves reales se gestionan en `/admin/api`.
- Referencia HTTP: `API.md` en la raíz del repo.
- Ejemplos: `GET /api/quote`, `GET /api/routes`, `POST /api/build-swap`, `GET /api/arbitrage/opportunities`, `GET /api/pool-health`, `GET /api/tokens`, `GET /api/analytics`.

## Autenticación (MVP)

Claves emitidas desde `/admin/api`: se guardan como **hash** (PostgreSQL con `DATABASE_URL` o `web/var/api-keys.json`). Uso vía `Authorization: Bearer <key>` o `x-api-key`. Rate limit por IP o por identidad de clave; con `UPSTASH_REDIS_REST_*` el contador es compartido entre réplicas. En producción, `RESERVEX_API_ENFORCE_KEYS=1` exige permisos en rutas sensibles (p. ej. armado de transacciones) fuera de peticiones mismo-sitio; ver `SECURITY_NOTES.md`.

## Cumplimiento

Sin servicios de ocultamiento de identidad. Cumplir leyes aplicables. Ver `DISCLAIMER.md`.
