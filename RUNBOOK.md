# ReserveX — Runbook operativo (producción)

## Pre-vuelo

1. **Auditoría**: no desplegar TVL significativo sin informe externo o proceso de bug bounty acordado.
2. **Claves**: deploy desde hardware wallet o firmas MPC; nunca `PRIVATE_KEY` en CI persistente.
3. **RPC**: proveedor con SLA; guardar segunda URL para failover en `.env` del indexer y operadores.

## Demos dev (local / CDK)

Reproducir MVP sin pasos mainnet: [README.md](README.md) — `make full-local-demo`, `make full-cdk-demo`, `make demo-status`, `make demo-reset`; detalle en [docs/DEV_E2E_AUDIT.md](docs/DEV_E2E_AUDIT.md). CDK native-gas: [docs/CHAIN_RUNBOOK.md](docs/CHAIN_RUNBOOK.md).

## Deploy core (Base mainnet)

```bash
cd contracts
cp .env.example .env   # completar BASE_MAINNET_RPC_URL, PRIVATE_KEY, BASESCAN_API_KEY
npm run compile
npm run deploy:base-mainnet
npm run verify:base-mainnet
```

Salida: `deployments/baseMainnet.json` (sin tokens mock).

## Tokens y pools reales

1. En `RiskManager`: `setTokenAllowed(token, true)` solo para ERC20 auditados/listados.
2. `Factory.createPool(tokenA, tokenB)` con orden canónico del factory.
3. `Pool.addLiquidity` con montos revisados (multisig).

Referencias de direcciones: [docs/PRODUCTION_MAINNET_BASE.md](docs/PRODUCTION_MAINNET_BASE.md).

## Timelock (recomendado pre-mainnet)

Después de transferir ownership al multisig, las acciones sensibles (`upgrade`, cambio de parámetros críticos, pausa global si existiera) deberían enrutarse vía **Timelock** con retardo mínimo publicado (p. ej. 24–48 h):

1. Desplegar **TimelockController** (OpenZeppelin u equivalente auditado) con **proposer** y **executor** = multisig (o proposer multisig + executor roles acotados).
2. Transferir a timelock las capacidades de admin en contratos que hoy exponen `onlyOwner` (FeeManager, RiskManager, Treasury, Factory), o bien dejar el multisig como owner único con procedimiento operativo estricto y plan de tránsito a timelock en la siguiente release.
3. Documentar en el runbook: dirección del timelock, delay, roles, y cómo cancelar operaciones si se detecta proponente comprometido.
4. No usar la EOA deployer para parámetros en mainnet una vez completada la migración.

Hasta que el código integre timelock en el mismo bytecode, este apartado es **checklist de operación**: multisig + retardo social (ventana de revisión) + monitoreo de transacciones programadas en el explorer.

## Transferencia de ownership (multisig)

Tras verificar contratos, ejecutar **desde la EOA deployer** (una vez cada contrato):

| Contrato | Función típica | Nuevo owner |
|----------|-----------------|------------|
| ReserveXFeeManager | `transferOwnership(multisig)` | Gnosis Safe / equivalente |
| ReserveXRiskManager | idem | mismo multisig |
| ReserveXTreasury | idem | mismo multisig |
| ReserveXFactory | idem | **mismo** multisig recomendado |
| ReserveXRouter | sin owner mutable\* | — |
| ReserveXArbitrageExecutor | revisar constructor / roles | — |

\*Confirmar en código actual si el router expone administración; ajustar tabla tras cada release.

**Orden sugerido**: FeeManager → RiskManager → Treasury → Factory; luego **renunciar** a roles innecesarios en el deployer.

Documentar txs en el explorer y archivar en el paquete de auditoría.

## Indexer + API

1. Crear base PostgreSQL y aplicar [docs/INDEXER_SCHEMA.sql](docs/INDEXER_SCHEMA.sql) **o** solo [docs/INDEXER_SNAPSHOT.sql](docs/INDEXER_SNAPSHOT.sql) para el MVP snapshot.
2. Cursor incremental: [docs/INDEXER_CURSOR.sql](docs/INDEXER_CURSOR.sql) (`reservex_indexer_cursor`). Si la tabla no existe, el indexer avisa en consola al guardar el cursor.
3. Variables: `DATABASE_URL`, `RESERVEX_DEPLOYMENT_PATH`, `INDEXER_RPC_URL`, `INDEXER_CONFIRMATIONS` (default 12), `INDEXER_REORG_BUFFER` (default 64), `INDEXER_FULL_RESCAN=1` para forzar recomputo de eventos sin merge incremental.
4. El indexer enriquece cada pool con `getReserves` y `getEffectivePoolFees`; el `deployment` debe incluir `contracts.feeManager`.
5. Cron / worker: `make indexer-start-localhost` / `make indexer-start-cdk`, `npm run index:local`, o `npm run start:loop` con `INDEXER_LOOP=1` (cada 1–5 min).

## Desarrollo E2E (Hardhat + CDK) — 2026

### Hardhat

1. `cd contracts && npx hardhat node`
2. `npm run deploy:local` → actualiza `deployments/localhost.json` + `apps/web/src/generated/reservex-deployment-*.ts`
3. `cd apps/web && npm run dev:reservex`
4. `.env.local`: `RESERVEX_RPC_URL=http://127.0.0.1:8545`, `RESERVEX_CHAIN_ID=31337`, `RESERVEX_DEPLOYMENT_PROFILE=localhost`, `NEXT_PUBLIC_RESERVEX_DATA_SOURCE=onchain` (recomendado)

### ReserveX Chain CDK

1. `make chain-up-native-gas` → `make print-l2-rpc` → `cast chain-id --rpc-url …`
2. Actualizar `contracts/.env` y redes; `make contracts-deploy`
3. `cd contracts && npm run sync:web-deployments` si hiciste deploy sin regenerar TS
4. `.env.local`: `RESERVEX_DEPLOYMENT_PROFILE=cdk`, RPC público CDK + chainId, mismos valores en `RESERVEX_RPC_URL` para APIs server
5. Indexer: `RESERVEX_DEPLOYMENT_PROFILE=cdk` o `RESERVEX_DEPLOYMENT_PATH=../../deployments/reservexCdk.json` + `INDEXER_RPC_URL=<L2>` (o `make indexer-start-cdk`).
6. API Next canónica: `http://localhost:3010/api/*`. API Express (`make api-start`, puerto 4000): subset + `GET /meta` para matriz de rutas.

### Verificación rápida

```bash
make dev-e2e-check
curl -s http://localhost:3010/api/deployment | head
curl -s http://localhost:3010/api/chain-status
curl -s http://127.0.0.1:4000/meta   # si levantaste Express
```

## Frontend

- `NEXT_PUBLIC_*` de contratos alineados con `baseMainnet.json`.
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` obligatorio.
- `RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk` o `RESERVEX_DEPLOYMENT_PATH` para `/api/deployment`, `/api/quote`, etc.
- `SKIP_PRODUCTION_ENV_CHECK=1` **solo** en CI de verificación de build, nunca en runtime productivo.

## Incidentes

- **Pausar**: si existe `pause` en pools o risk, activar según playbook legal/ops.
- **RPC caído**: rotar URL; indexer retoma por `FROM_BLOCK` si se documenta último bloque indexado.

## Paquete para auditoría

Incluir: hash de commit, `npm run compile && npm test`, copia de `deployments/baseMainnet.json`, ABIs exportados (`reservex-contract-abis.ts`), lista de direcciones privilegiadas y este runbook.
