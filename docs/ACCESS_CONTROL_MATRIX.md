# Matriz de control de acceso (ACL) — ReserveX MVP

Leyenda **Permission**: `owner` = `Ownable.onlyOwner`; `any` = callable por cualquier cuenta; `factory` = definido en despliegue.

| Contract | Function | Permission | Risk | Event emitted | Future owner | Mainnet recommendation |
|----------|----------|------------|------|---------------|--------------|-------------------------|
| ReserveXFactory | `createPool` | `owner` si `curatedMode`; si no, `any` | Creación de pares no listados | `PoolCreated` | Multisig curador | Mantener curated + governance |
| ReserveXFactory | `setCuratedMode` | `owner` | Cambia quién puede crear pools | — | Timelock | Timelock largo |
| ReserveXFactory | `setAdmins` | `owner` | Apunta fee/risk/treasury | — | Multisig | Verificar addresses |
| ReserveXPool | `addLiquidity` / `removeLiquidity` | `any` | IL / rug de liquidez propia | `LiquidityAdded` / `LiquidityRemoved` | — | Auditoría math |
| ReserveXPool | `swapExactInput` | `any` (sujeto RiskManager) | Slippage / MEV | `SwapExecuted`, `ProtocolFeeCollected` | — | Parámetros Risk |
| ReserveXRouter | `swapExactTokensForTokens` | `any` | Rutas maliciosas mitigado por pools factory | — | — | Monitoreo |
| ReserveXFeeManager | `setGlobalFees` / overrides | `owner` | Revenue routing | `FeeUpdated`, `PoolFeeOverrideSet` | Multisig fees | Timelock corto |
| ReserveXRiskManager | `setPoolPaused`, límites | `owner` | Censura operativa | `PoolPaused` / `PoolUnpaused`, etc. | Ops multisig | Separar rol ops |
| ReserveXTreasury | `receiveFee` | `any` (pull + accounting) | Solo si caller envía tokens | `TreasuryDeposit` | — | Lista blanca callers opcional |
| ReserveXTreasury | `withdraw` | `owner` | Salida de fondos protocolo | `TreasuryWithdraw` | Multisig treasury | Multisig + cold |
| ReserveXArbitrageExecutor | `executeTwoPoolArbitrage` | `any` | Rentabilidad / composición | `ArbitrageExecuted` | — | Igual que swaps |

## Eventos críticos sugeridos para monitoreo

- `TreasuryWithdraw`, `PoolPaused`, `FeeUpdated`, `ArbitrageExecuted`, `SwapExecuted` (agregados).
