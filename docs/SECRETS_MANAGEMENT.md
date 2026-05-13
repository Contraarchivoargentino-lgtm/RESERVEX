# Gestión de secretos — ReserveX

## Reglas generales

- **No commitear** `.env`, `.env.local`, claves privadas, API keys de proveedores ni cookies de sesión admin.
- Prefijo `NEXT_PUBLIC_*`: visible en el navegador — **nunca** almacenar secretos reales ahí (solo IDs públicos de proyecto si aplica).
- Variables sensibles recomendadas solo en servidor / CI secrets: `PRIVATE_KEY`, `DEPLOYER_PRIVATE_KEY`, `DATABASE_URL`, claves de indexer, etc.

## `.gitignore`

El repo ignora `.env`, `.env.local` y artefactos de build; mantener cualquier nuevo archivo de credenciales fuera del índice.

## Rotación

- Rotá claves si hay filtración o salida de miembro del equipo; invalidá sesiones admin (`apps/web` usa cookies firmadas — rotar `ADMIN_SESSION_SECRET` si existe en vuestro entorno).

## CDK / Kurtosis

- URLs RPC de devnet no son secretas por sí solas, pero exponen superficie; no publiques endpoints internos corporativos sin VPN/firewall.
