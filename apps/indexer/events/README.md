# Event indexer (futuro)

## Fuentes

Contratos ReserveX (`ReserveXFactory`, `ReserveXPool`, `ReserveXTreasury`, `ReserveXArbitrageExecutor`, `ReserveXFeeManager`, `ReserveXRiskManager`).

## Pipeline sugerido

1. WebSocket / RPC `eth_subscribe` o `eth_getLogs` por rangos.
2. Normalización de eventos → tablas (`swaps`, `liquidity_events`, `treasury_events`, …).
3. API interna para frontend y Enterprise API (sustituir mocks).

## MVP

Sin worker en ejecución; esquema SQL en `docs/INDEXER_SCHEMA.sql`.
