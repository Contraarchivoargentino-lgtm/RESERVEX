# Visión del protocolo (MVP)

ReserveX concentra liquidez en pools **constant product** con fees separadas:

- parte LP (permanece en reservas),
- parte tesorería,
- parte fondo de riesgo,
- arbitraje con fee sobre ganancia hacia **Growth** en `ReserveXTreasury`.

La **tesorería** acredita por buckets lógicos (`Treasury`, `RiskFund`, `GrowthFund`, `GovernanceFund`).

El **RiskManager** no mueve fondos de usuarios: solo listas, límites operativos y pausas de pools.

Fiat tokenizado: categoría `fiat_token` en taxonomía de tokens UI; integraciones futuras con **emisores externos**. ReserveX MVP **no emite** fiat on-chain.
