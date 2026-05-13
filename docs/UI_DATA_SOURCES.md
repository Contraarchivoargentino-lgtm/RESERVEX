# Fuentes de datos en la UI

| Kind (resumen) | Uso |
|----------------|-----|
| `onchain` | Lectura directa de contrato o RPC del servidor. |
| `indexer` | Snapshot Postgre u otro store indexado. |
| `api` | Agregación Next `/api/*`. |
| `estimated` | Modelo matemático documentado (p. ej. slippage, arbitraje lite). |
| `documented` | Texto de política o layout sin afirmar dato en vivo. |
| `unavailable` / `future` | Capability no presente en el entorno. |

Tipos completos en `apps/web/src/lib/data-source/data-source-types.ts`. Badges en `DataSourceBadge`, frescura en `LastUpdatedLabel` / `StaleDataWarning`.

## Rutas relacionadas

- **LP Cockpit:** `/app/lp-cockpit` — panel `LpCockpitPanel` (balances LP vía `balanceOf`, salud vía `/api/pool-health`).
- **Portfolio:** `/app/portfolio` — vista resumida + tabla mock de tokens (etiquetada).
- **Chain / live:** datos de demostración en `/app/live-status` y `/chain/status` (`LiveStatusBoard`).

Ver inventario de componentes en [`UI_COMPONENTS.md`](UI_COMPONENTS.md).
