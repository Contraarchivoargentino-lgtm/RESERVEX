# Modo defensa del protocolo

## Pausas y límites

El `RiskManager` expone `poolPaused`, `maxSwapAmount` y categorías de riesgo por pool. La UI institucional (`/app/risk`, admin riesgo) lee estas vistas vía `GET /api/risk` y las cruza con `pool-health`.

## Circuit breakers

Un pool **pausado** actúa como interruptor de negocio: la UI lo resalta y las rutas de ejecución deben considerar revert o bloqueo en el router según el despliegue.

No hay automatización off-chain de “defensa” en este repo: solo lectura y señalización honesta.
