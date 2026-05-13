# ReserveX — notas de seguridad operativa

Documentación complementaria: `docs/SECURITY_AUDIT.md`, `docs/SECURITY_CHECKS.md`, `docs/ACCESS_CONTROL_MATRIX.md`.

## Principios

- MVP **no custodial**: las claves de usuario no pasan por el backend; los fondos de protocolo (tesorería) están en contratos con ACL documentada.
- **ChainId y deployments**: siempre validar `deployments/*.json`, `chainId` RPC ↔ JSON y variables `NEXT_PUBLIC_*` / `RESERVEX_*` antes de firmar o liberar builds.
- **Arbitraje y RiskManager**: el ejecutor de arbitraje debe pasar por las mismas comprobaciones `assertSwapAllowed` que un swap directo (montos reales por hop).

## Cambios recientes (mayo 2026)

- Validaciones `address(0)` / montos cero en Router, Pool, Treasury, ArbitrageExecutor; límites de slippage explícitos en arbitraje.
- Escritura atómica de JSON de deployment e indexer (`tmp` + `rename`) con backup `.bak.*`.
- Tests dedicados `contracts/test/ReserveX.security.test.ts`.
- API Express: `helmet`, rate limit, límite de body JSON, timeouts RPC opcionales.
- Front: comprobación de `receipt.status`, avisos de red/deployment, resumen de riesgo en swap.

## Riesgos aceptados / diferidos

- **Curated mode off**: cualquier dirección puede llamar `createPool`; solo usar en entornos controlados.
- **Owner único** en Treasury/Fee/Risk/Factory (MVP): documentado para migración a multisig/timelock.
- **Slither**: opcional en local si el binario no está instalado; CI puede marcar el job como no bloqueante si la toolchain falla.
