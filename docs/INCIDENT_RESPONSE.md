# Respuesta a incidentes (plantilla breve)

## Clasificación rápida

1. **Integridad de fondos** (retiros Treasury no autorizados, exploit de pool/router).
2. **Disponibilidad** (RPC caído, indexer corrupto).
3. **Integridad de configuración** (deployment JSON equivocado, chainId erróneo).

## Contención inmediata

- **On-chain**: usar `ReserveXRiskManager.setPoolPaused(true)` en pools afectados si el vector es swap/router; coordinar con multisig owner.
- **Off-chain**: deshabilitar endpoints públicos o rotar API keys si hay abuso de rate limit / datos filtrados.

## Investigación

- Conservar logs del indexer, snapshots JSON (`*.bak.*`), y hashes de transacción sospechosas.
- Comparar ABIs y direcciones contra commit/tag conocido.

## Comunicación

- Registrar línea de tiempo interna; comunicación externa solo tras validar hechos (este MVP es testnet-oriented).

## Post-mortem

- Entrada en `docs/SECURITY_AUDIT.md` (tabla) con severidad y estado `needs review` → `fixed`.
