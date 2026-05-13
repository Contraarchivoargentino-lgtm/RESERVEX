# Seguridad — ReserveXFeeManager

- **ACL**: todo cambio de parámetros (`setGlobalFees`, overrides por pool, `setArbitrageProfitShareBps`, `setPoolClass`) es **solo owner**.
- **Invariante económica**: `_validateFees` exige `lp + treasury + risk + growth == total` y que ningún campo supere 10_000 bps.
- **Overrides desactivados**: `hasPoolOverride[pool] == false` ignora valores residuales en `poolFeesOverride` (activar sólo con `active=true`).
- **Riesgo operativo**: owner malicioso o comprometido puede elevar comisiones dentro del techo BPS; mitigar con multisig y límites off-chain de política.
