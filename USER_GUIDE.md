# Guía de usuario — ReserveX MVP

ReserveX es un protocolo **no custodial**: conectás tu wallet y firmás transacciones hacia contratos inteligentes. No hay cuentas con saldo interno ni KYC en el uso directo.

## Empezar

1. Desplegá contratos locales (ver `README.md`) y generá `deployments/localhost.json`.
2. Levantá el frontend (`web/`) y abrí la landing en `/`.
3. Entrá a **Abrir app** → conectá wallet en Hardhat/Base de prueba según configuración.

## Módulos de producto

| Ruta | Descripción |
|------|-------------|
| `/app/dashboard` | Resumen y accesos |
| `/app/swap` | Intercambio (ReserveX Swap) |
| `/app/pools` | Lista de pools (ReserveX Pools) |
| `/app/liquidity` | Centro de liquidez (enlaces a agregar / retirar) |
| `/app/liquidity/*` | Agregar o retirar liquidez |
| `/app/arbitrage` | Convergencia de precios entre pools (bps; indexer primero) |
| `/app/portfolio` | Resumen + LP (panel compartido con cockpit) |
| `/app/lp-cockpit` | LP Cockpit: posiciones, salud y acciones |
| `/app/history` | Historial (demo / indexer) |
| `/app/risk` | Panel de riesgo institucional (RiskManager + salud) |
| `/app/treasury` | Tesorería on-chain + liquidez LP protocolaria si aplica |
| `/app/live-status` | Estado compuesto cadena + deployment + salud |
| `/app/terminal` | Accesos y métricas compactas para operadores |
| `/app/risk-warnings` | Banderas rápidas |
| `/app/settings` | Ajustes UI + panel de salud del sistema |
| `/chain/*` | Operaciones de cadena (RPC, contratos, deployment, CDK, runbook) |
| `/docs/*` | Documentación pública índice (enlaza Markdown del repo) |
| `/enterprise` | API empresarial (cotizaciones y calldata) |

## UI operativa

Cada vista muestra badges de fuente cuando aplica; no se presentan montos fiat inventados en tesorería. Ver `docs/UI_UX_AUDIT.md`, `docs/UI_ROUTE_AUDIT.md`, `docs/UI_COMPONENTS.md` y `docs/UI_DATA_SOURCES.md` en el repo.

## Riesgos

Leé `DISCLAIMER.md` y `RISK_MODEL.md`. Operás bajo tu propio riesgo.
