# Motor de arbitraje (TypeScript)

Implementación principal: `web/src/lib/arbitrage/` (reexporta `engines/arbitrage-engine.ts`).

## Funciones clave

| Función | Rol |
|---------|-----|
| `scanInternalPools` | Pools mock/indexados |
| `findStablecoinArbitrage` / `findArbitrageFromIndexedPools` | Detección de spreads |
| `calculateGrossSpread` / `calculateNetProfit` | Economía del trade |
| `filterByMinProfit` / `rankOpportunities` | Filtrado y ranking |
| `buildArbitrageTx` | Payload/calldata de referencia |
| `simulateExecution` | Validación MVP sin envío |

## Comportamiento on-chain

El ejecutor en Solidity valida rentabilidad mínima y revierte si no aplica; ver tests en `contracts/test/ReserveXCore.test.ts`.
