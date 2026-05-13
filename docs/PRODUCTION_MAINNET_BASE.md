# ReserveX — Producción en Base (mainnet, chainId 8453)

**Red objetivo por defecto del plan de migración**: [Base](https://base.org) mainnet. Podés duplicar este documento para otra EVM tras auditar direcciones y riesgo.

## Tokens de referencia (verificar en [BaseScan](https://basescan.org) antes de listar)

| Símbolo | Dirección | Decimales | Notas |
|--------|-----------|-----------|--------|
| USDC | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 | USDC nativo en Base |
| WETH | `0x4200000000000000000000000000000000000006` | 18 | Wrapped ETH L2 |
| DAI | `0x50c5725949A6F0c72E6C4a641F24049A917DB0Cb` | 18 | Verificar liquidez y riesgo |

**Nunca uses `MockERC20` en mainnet.** Los pares iniciales deben ser solo ERC20 ya desplegados y comprobados.

## Pares sugeridos (día 1)

- USDC / WETH (bluechip / volumen)
- USDC / DAI (estables), **solo** si ambos tienen liquidez y política de riesgo aceptable

Ajustá `RiskManager` (categoría, `maxSwapAmount`, whitelist) **antes** de anunciar liquidez pública.

## Riesgos operativos

- **RPC**: proveedor con SLA; rotación de URL documentada en [RUNBOOK.md](RUNBOOK.md).
- **iCloud/Desktop**: no correr `next dev` ni guardar `.next` en carpetas sincronizadas.
- **Claves**: deploy con hardware wallet o servicio de firmas; `PRIVATE_KEY` solo en CI effímero o máquina aislada — nunca en el repo.

## Variables (contratos)

Ver `contracts/.env.example` — sección Base mainnet.

## Post-deploy

1. Verificar contratos en Basescan (`npm run verify:base-mainnet`).
2. Transferir ownership de contratos a **multisig** (ver RUNBOOK).
3. Frontend: solo direcciones vía `NEXT_PUBLIC_*` (no commitear PK).
4. Indexer: `DATABASE_URL` + RPC mainnet en producción.
