# Opciones de rollup / appchain (documental)

Este archivo resume **candidatos** para ReserveX Chain. **No** hay despliegue ni configuración real de OP Stack, Polygon CDK ni Avalanche en el MVP.

## OP Stack (rollup optimista)

- **Idea**: L2 sobre Ethereum con secuenciación OP, disputas/fault proofs según versión del stack.
- **Pros**: ecosistema maduro, herramientas de dev, Eth como capa de liquidación.
- **Contras**: latencia de withdrawal clásica L2; complejidad operativa del secuenciador.
- **ReserveX encaje**: fee market y políticas de MEV pueden integrarse en **batch poster** + contratos L2 propios.

## Polygon CDK (zk / validium / rollup configurable)

- **Idea**: chain propia con pila modular Polygon; posible enfoque validium para coste.
- **Pros**: flexibilidad, soporte enterprise; compatibilidad EVM.
- **Contras**: decisiones de disponibilidad de datos y seguridad según modo.
- **ReserveX encaje**: buen candidato si se prioriza **throughput** de swaps estables y acuerdos con proveedores.

## Avalanche L1 (Subnet propia)

- **Idea**: subnet con validadores dedicados; liquidación no necesariamente Ethereum directo.
- **Pros**: control fuerte sobre red; latencia predecible con buen diseño de staking.
- **Contras**: bridge hacia otras redes requiere diseño cuidadoso; ecosistema distinto al OP.
- **ReserveX encaje**: opción si el producto es **appchain casi closed** con bridge canónico hacia hubs líquidos.

## Estado actual del repo

- `chain.config.ts` usa `rollupFlavor` como **etiqueta** sin activar nodos.
- `genesis.mock.json` es **placeholder**.
- El frontend y los contratos MVP corren en **local / testnet EVM genérica** hasta decidir stack.

## Próximo paso (fuera de alcance MVP)

Elegir stack → definir **security council**, **upgradeability**, **bridge canónico** y **retiros** (ver `BRIDGE_ARCHITECTURE.md`).
