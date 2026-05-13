# Auditoría defensiva ReserveX (interna)

Ámbito: endurecimiento MVP (contratos, router, arbitraje, tesorería, fees, riesgo, deploy, API, indexer, SDK, front). No sustituye auditoría externa formal.

## Resumen de hallazgos

| ID | Severidad | Hallazgo | Estado | Archivos / área | Tests |
|----|-----------|---------|--------|-----------------|-------|
| RX-01 | **HIGH** | Arbitraje podía no aplicar `RiskManager` al segundo hop con montos reales | **fixed** | `ReserveXArbitrageExecutor.sol` | `ReserveX.security.test.ts` |
| RX-02 | **HIGH** | Retiros de tesorería a `address(0)` permitidos | **fixed** | `ReserveXTreasury.sol` | `ReserveX.security.test.ts` |
| RX-03 | **MEDIUM** | Router sin validar `to`, `amountIn` ni tokens `address(0)` en path | **fixed** | `ReserveXRouter.sol` | `ReserveX.security.test.ts` |
| RX-04 | **MEDIUM** | Pool swap permitía `amountIn == 0` y destinos cero | **fixed** | `ReserveXPool.sol` | `ReserveX.security.test.ts` |
| RX-05 | **MEDIUM** | Contratos del ejecutor sin validar direcciones en constructor | **fixed** | `ReserveXArbitrageExecutor.sol` | implícito compile |
| RX-06 | **MEDIUM** | Front consideraba éxito sin `receipt.status === success` | **fixed** | `use-reservex-swap.ts` | manual |
| RX-07 | **MEDIUM** | Indexer escribía JSON sin atomicidad | **fixed** | `apps/indexer/src/persist.ts`, `atomic-json.ts` | — |
| RX-08 | **MEDIUM** | Deploy JSON sobrescrito sin backup atómico | **fixed** | `deploy-local.ts`, `deploy-production.ts`, `atomic-write-json.ts` | — |
| RX-09 | **LOW** | API Express sin helmet / rate limit / tope JSON | **fixed** | `apps/api/src/index.ts`, `security.ts` | — |
| RX-10 | **LOW** | MockERC20 / RXG mint a address cero | **fixed** | `MockERC20.sol`, `RXGGasTokenL1.sol` | compile |
| RX-11 | **INFO** | `curatedMode=false` abre creación de pools a cualquier cuenta | **accepted** | `ReserveXFactory.sol` | política operativa |
| RX-12 | **INFO** | Multihop router usa `balanceOf` en hops intermedios (polvo residual posible) | **accepted** | `ReserveXRouter.sol` | diseño MVP |

## Próximos pasos sugeridos

- Auditoría externa previo a mainnet; multisig + timelock en roles `owner`.
- Vigilar dependencias npm (`npm audit`) y reproducibilidad de imágenes Kurtosis/CDK.
