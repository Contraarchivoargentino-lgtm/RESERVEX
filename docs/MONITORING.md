# Monitoreo (orientativo)

## On-chain

- **Eventos**: volumen de `SwapExecuted`, depósitos `TreasuryDeposit`, retiros `TreasuryWithdraw`, pausas `PoolPaused`, cambios `FeeUpdated`, arbitrajes `ArbitrageExecuted`.
- **Salud RPC**: latencia, errores `eth_call`, altura de bloque estancada.

## Off-chain

- **API Express** (`/health`, `/meta`): disponibilidad y versión desplegada.
- **Next.js**: rutas `/api/*` críticas (quote, build-swap) — latencias y ratio 5xx.
- **Indexer**: frescura de `indexedAt` en `indexed-state.json` o tabla Postgres.

## Alertas sugeridas

- Spike de retiros de tesorería o cambios de fees en ventana corta.
- Caída de sincronía entre `deployment.chainId` y RPC en jobs programados (`make health-check`).
