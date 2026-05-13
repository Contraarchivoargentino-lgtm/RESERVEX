# ReserveX Devnet Strategy

## Decisión

**No** se implementa OP Stack, Polygon CDK ni Avalanche L1 todavía. El proyecto debe validar primero:

1. DEX local real end-to-end.
2. Testnet EVM pública controlada (Base Sepolia preferida).
3. Indexer/API con eventos reales.
4. Uso real de swaps, pools y arbitraje interno.

## Señales mínimas antes de elegir stack

- Flujo de wallet-to-contract estable en testnet.
- Métricas indexadas de swaps/pools/treasury.
- Coste operativo estimado de cada stack.
- Requerimientos de bridge y withdrawal delay aceptables.
- Política de MEV compatible con el producto.
- Auditoría o revisión externa de contratos core.

## Cuando empiece Devnet

`chain-config/` será la fuente inicial para:

- chain ID mock;
- native token RXG conceptual;
- gas policy;
- explorer URL mock;
- network descriptors para wagmi/viem;
- deployment de contratos core.

La Devnet debe ser desechable, sin bridge real y sin activos reales.

