# Política económica — ReserveX (MVP)

ReserveX busca **ingresos reales** por fees de trading, uso de API e, eventualmente, listados y servicios, **sin** prometer APY fijo, **sin** subsidio infinito de tesorería y **sin** TVL “muerto” como objetivo explícito.

## Principios

1. **Sin APY garantizado**: el retorno de los LP proviene de **fees de swap** reales y, puntualmente, de **campañas de incentivo acotadas** con KPI y presupuesto finito.
2. **Incentivos con techo**: toda campaña define `campaignBudget`, ventana (`startBlock`/`endBlock`), KPI (`targetTVL`, `targetVolume`) y **no** se renueva automáticamente sin revisión.
3. **Experimental autofinanciado**: pools experimentales no tienen subsidio de tesorería por defecto; incentivos externos deben ser **financiados por sponsor**.
4. **Tesorería estratégica**: la tesorería solo destina incentivos a líneas **alineadas al protocolo** (Stable Core / bluechips auditados), nunca a mantener apariencia de TVL.
5. **Transparencia de datos**: métricas en UI/API se etiquetan como **real** (indexer/RPC), **lite** (modelo o demo), o **future** (no implementado).

## Mapa de documentos

| Documento | Tema |
|-----------|------|
| [TREASURY_POLICY.md](TREASURY_POLICY.md) | Buckets, flujos, crecimiento |
| [INCENTIVES_POLICY.md](INCENTIVES_POLICY.md) | Campañas y reglas de paro |
| [POOL_PROFITABILITY.md](POOL_PROFITABILITY.md) | Revenue/costo/profit por pool |
| [API_MONETIZATION.md](API_MONETIZATION.md) | Planes API |
| [ARBITRAGE_REVENUE.md](ARBITRAGE_REVENUE.md) | Split arbitraje on-chain vs política |
| [POOL_HEALTH_SCORE.md](POOL_HEALTH_SCORE.md) | Salud operativa por pool (UI/API) |
| [TREASURY_TRANSPARENCY.md](TREASURY_TRANSPARENCY.md) | Snapshots tesorería honestos |

## Implementación en repo

- TypeScript: `apps/web/src/lib/economics/*`
- Admin: `/admin/economics`, `/admin/fees`, `/admin/treasury`
- API agregada: `GET /api/economics/snapshot`

## Enums Solidity relevantes

- `PoolFeeClass`: StableCore, BlueChip, Ecosystem, Experimental
- `RiskCategory`: A_StableCore … D_Experimental, X_Blocked
- `TreasuryFund`: Treasury, RiskFund, GrowthFund, GovernanceFund

Lane de producto **“Fiat Token Future”** se documenta como mapeo a `PoolFeeClass.Ecosystem` hasta que exista enum dedicado.
