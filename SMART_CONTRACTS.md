# Smart contracts

| Contrato | Rol |
|---------|-----|
| `MockERC20` | ERC20 de prueba, `mint` opcional público (solo test/local). |
| `ReserveXFeeManager` | BPS globales, overrides por pool, share de profit de arbitraje. |
| `ReserveXRiskManager` | Tokens permitidos, categorías A–X, pausa, max swap, slippage sugerido. |
| `ReserveXTreasury` | Ingresos por `receiveFee`, buckets, retiros solo owner (MVP). |
| `ReserveXPool` | AMM x*y=k, LP ERC20 (RXLP), split de fees on-chain. |
| `ReserveXFactory` | `createPool`, modo curado, registry. |
| `ReserveXRouter` | Swaps multi-hop contra pools registradas. |
| `ReserveXArbitrageExecutor` | Arbitraje atómico 2 pools mismo par (interno), fee sobre profit. |

Eventos clave: `PoolCreated`, `LiquidityAdded`, `LiquidityRemoved`, `SwapExecuted`, `ProtocolFeeCollected`, `ArbitrageExecuted`, `TreasuryDeposit`, `FeeUpdated` (FeeManager), `PoolPaused`/`PoolUnpaused`, `RiskCategoryUpdated`.

Explorers: preparar `hardhat.config.ts` con `customChains` Base Sepolia, etc.

## Decisión MVP: pools canónicos por par

`ReserveXFactory` mantiene **un pool canónico por par** para reducir superficie de routing y evitar fragmentación temprana. El arbitraje interno entre pools del mismo par se conserva en tests y scripts como preparación técnica, pero para producto real se agregará un **ExternalPoolRegistry / ExperimentalPoolRegistry** separado antes de permitir múltiples pools por par en la UI/API.

Motivo:

- `ReserveXRouter.getAmountsOut` hoy espera una pool única por par;
- el MVP prioriza swaps estables simples y seguridad operativa;
- pools experimentales o externos deben tener risk category y disclosure propios.

## Tests de hardening actuales

La suite cubre:

- creación de tokens/pools y provisión de liquidez;
- swaps exact input;
- cálculo exacto de fees a `Treasury` y `RiskFund`;
- router multi-hop;
- arbitraje rentable y no rentable;
- slippage protection (`InsufficientOutput`);
- pausa de pool para swaps;
- límite `maxSwapAmount`;
- retiros de liquidez aunque el pool esté pausado.
