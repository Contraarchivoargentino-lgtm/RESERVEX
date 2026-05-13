# Ingresos por arbitraje — ReserveX

## Implementación on-chain actual (`ReserveXArbitrageExecutor`)

1. El ejecutor recibe `amountIn` del **token de partida**, realiza dos swaps en pools del **mismo par** y obtiene `finalBal` del token de partida.
2. **Profit bruto** (en unidades del token de partida): \( \max(0,\ finalBal - amountIn) \).
3. Si `profit < minProfit`, la transacción **revierte** (`Unprofitable`).
4. **Cuota protocolo** (única palanca): `protocolFee = profit * arbitrageProfitShareBps / 10_000` leída de `ReserveXFeeManager.arbitrageProfitShareBps()`.
5. La **totalidad** de `protocolFee` se envía a **`TreasuryFund.GrowthFund`** vía `treasury.receiveFee`.
6. El **ejecutor** recibe `finalBal - protocolFee` del mismo token.

**No existe** hoy reparto automático entre “Treasury general”, “RiskFund” e “infra” dentro del contrato de arbitraje: eso es **política objetivo** documentada en `apps/web/src/lib/economics/policy-arbitrage.ts` y en Admin **Economía**.

## Gas

El gas nativo (p. ej. RXG en CDK) lo paga quien firma la transacción. **No** se descuenta del `profit` tokenizado en el contrato; cualquier comparación gas vs profit exige precio off-chain.

## Política objetivo (Retail / Wholesale)

| Segmento   | Ejecutor | Tesorería | Risk | Infra |
|------------|----------|-----------|------|-------|
| Retail     | 80%      | 15%       | 5%   | 0%    |
| Wholesale  | 75%      | 15%       | 5%   | 5%    |

Estos porcentajes son **guía de gobernanza** (reparto del profit bruto). Para alinear bytecode habría que extender el executor o enrutar varios `receiveFee` con porcentajes distintos: **fuera de alcance del MVP** salvo decisión explícita de protocolo.

## UI / motor lite (`arbitrage-engine`)

- Las oportunidades listadas son **informational**.
- Se aplica un **arrastre ilustrativo** `ILLUSTRATIVE_ARB_COST_DRAG_BPS` (gas+slippage en espacio simplificado de bps). Si el spread neto ≤ 0, **no** se incluye en la lista.
- `executableOnChain` permanece **false** en la API; la ejecución real exige `simulateTwoPoolArbitrage` / wallet y revisión de `minProfit`.

## Enlaces

- Contrato: [`contracts/contracts/ReserveXArbitrageExecutor.sol`](../contracts/contracts/ReserveXArbitrageExecutor.sol)
- Policy TS: [`apps/web/src/lib/economics/policy-arbitrage.ts`](../apps/web/src/lib/economics/policy-arbitrage.ts)
