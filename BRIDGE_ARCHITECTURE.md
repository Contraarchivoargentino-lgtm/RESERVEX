# Arquitectura de bridge (mock / futuro)

## Alcance

- **MVP / testnet**: **ningún bridge real** hacia mainnet u otras redes productivas.
- Este documento define **referencia** para un **bridge canónico futuro** cuando ReserveX Chain exista como appchain/L2/L1.

## Bridge mock (desarrollo)

- Para pruebas locales: tokens **minteados** (`MockERC20`) y **faucet**; sin custodia central de usuarios.
- “Bridge mock” = scripts que simulan **lock/mint** o **burn/release** entre dos redes de prueba, **sin seguridad de producción**.

## Bridge canónico (futuro)

- **Canónico**: contratos auditados + multisig/timelock + monitorización.
- **Activos soportados iniciales** (intención de producto): **USDC, USDT, DAI, WETH** como representaciones en ReserveX Chain según emisor/red de origen.
- **Riesgos**:
  - riesgo de **contrato bridge**;
  - riesgo de **oracle / proof** según stack (optimistic vs zk);
  - riesgo operativo (claves, pausas, upgrades).

## Retrasos de retiro (withdrawal delay)

Dependen del stack:

| Stack (candidato) | Retraso típico (indicativo) |
|-------------------|-----------------------------|
| OP Stack (optimistic) | Días a la semana según configuración y versión de proofs |
| Polygon CDK (ZK / validium) | Minutos a horas según finalidad L1 y modo DA |
| Avalanche Subnet | Depende del diseño de puente hacia C-Chain / otras redes |

**No fijamos parámetros** en el MVP: se documentará al elegir tecnología.

## Cumplimiento y transparencia

- ReserveX no custodia fondos de usuarios en el DEX; el **bridge** puede implicar **custody temporal** en contratos — debe diseñarse con **timelock**, **pausas acotadas** y **disclosure** clara.
- **Sin** mecanismos para eludir sanciones o ocultar identidad: el producto apunta a **transparencia** y **operación wallet-to-contract**.

## Relación con el frontend

- Enlaces a explorers y estados de bridge aparecerán en el **dashboard de chain** cuando haya redes reales; hoy son **placeholders** (`explorer-mock`).
