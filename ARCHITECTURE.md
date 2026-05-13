# Arquitectura

```
┌───────────────┐     ┌──────────────────┐     ┌─────────────────┐
│   Frontend    │────▶│ Next.js API mock │────▶│ Motores TS      │
│  (wagmi/RK)  │     │  /api/*          │     │ router/arbitrage│
└───────┬───────┘     └──────────────────┘     └─────────────────┘
        │ on-chain                    │
        ▼                               ▼
┌──────────────────────────────────────────────────────────┐
│ EVM (Hardhat/Anvil → futuro Base/Arb/Op/Poly testnets)  │
│ ReserveXFactory / Pool / Router / ArbExecutor / Treasury │
│ FeeManager / RiskManager / MockERC20                      │
└──────────────────────────────────────────────────────────┘
        │
        ▼ (opcional)
┌──────────────────┐
│ Indexer + Postgres│
└──────────────────┘
```

Principios: **sin custodia**, **sin cuentas con saldo**, **sin KYC** en MVP, **sin fiat real**.

## Evolución: ReserveX Chain

La capa EVM del diagrama puede consolidarse como **appchain / L2 propia** (**ReserveX Chain**): configuración y políticas mock en `chain-config/`, visión en `RESERVEX_CHAIN.md`. No hay despliegue de rollup en el MVP.
