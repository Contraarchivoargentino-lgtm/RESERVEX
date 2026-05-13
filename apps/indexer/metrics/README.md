# Chain & protocol metrics (futuro)

## Paneles

- **Gas**: promedio, percentiles, multiplicadores por clase (`gas-policy.ts`).
- **DEX**: volumen por par, TVL, fees LP vs protocolo.
- **Treasury**: flujos por bucket y token.
- **Arbitrage**: spreads detectados vs ejecutados, fees al protocolo.

## Fuente de verdad

- Agregados desde DB del indexer + opcionalmente nodos propios.

## MVP

Datos mostrados en `/app/chain` son **mock** hasta conectar indexer.
