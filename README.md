# ReserveX

ReserveX es un MVP **no custodial** (wallet-to-contract) orientado a **stablecoins**, **arbitraje** y tesorería on-chain. Soporta despliegue local **Hardhat**, redes públicas (p. ej. Base) y **ReserveX Chain Devnet** vía [Polygon CDK / Kurtosis](docs/CDK_DEPLOYMENT.md).

**Checklist maestro (producto, ops, economía, seguridad, criterios “vivo / testnet / LPs”):** [docs/RESERVEX_MASTER_CHECKLIST.md](docs/RESERVEX_MASTER_CHECKLIST.md).

**Arquitectura sin Docker obligatorio (Vercel + Postgres + Upstash + Render):** [docs/RUN_WITHOUT_DOCKER.md](docs/RUN_WITHOUT_DOCKER.md).

**Checklist y variables para deploy Vercel:** [docs/VERCEL_PRODUCTION_CHECKLIST.md](docs/VERCEL_PRODUCTION_CHECKLIST.md).

**Subir el proyecto a GitHub:** [docs/GITHUB_SETUP.md](docs/GITHUB_SETUP.md).

### Demo end-to-end (contratos + generated + servicios)

| Comando | Propósito |
|---------|-----------|
| `make full-local-demo` | Con **Hardhat node** en marcha: deploy local, validación, instrucciones indexer/API/web (**3010**, **4000**, RPC **8545**). |
| `make full-cdk-demo` | Con CDK native-gas levantado: `RESERVEX_DEMO_ASSUME_CHAIN_UP=1 make full-cdk-demo`. Sin cadena, imprime `make chain-up-native-gas`. |
| `make demo-status` | **OK / WARN / FAIL**: RPCs, deployments, generated, ABIs, API/Next/indexer, env (sin secretos). |
| `make demo-reset` | Requiere `RESERVEX_DEMO_RESET_CONFIRM=1`; limpia snapshot indexer u opciones documentadas en `scripts/demo-reset.mjs`. |

Equivalente npm: `npm run demo:local`, `demo:cdk`, `demo:status`, `demo:reset`.

### Diagnóstico rápido

```bash
make demo-status
make health-check
make validate-deployment
RESERVEX_VALIDATE_ALL=1 make validate-deployment  # ambos JSON si hay RPCs
make dev-e2e-check
```

Ver `docs/DEV_E2E_AUDIT.md` y `docs/CHAIN_RUNBOOK.md` para detalle.

### Terminal operativa (liquidez / riesgo)

- **Live status:** `/app/live-status` (misma composición que `/chain/status` dentro del área Chain).
- **Chain ops:** `/chain/dashboard` y subrutas `/chain/*` (RPC, contratos, deployment, gas, CDK, runbook).
- **Terminal denso:** `/app/terminal`.
- **Salud de pools:** `GET /api/pool-health` — ver `docs/POOL_HEALTH_SCORE.md`, `docs/RESERVEX_TERMINAL.md`, `docs/UI_DATA_SOURCES.md`.

| Capa | Real (on-chain / repo) | Lite / demo | Stub o solo documentado |
|------|-------------------------|-------------|-------------------------|
| Contratos | AMM v2-style, router, fees, treasury, risk, arb executor, mocks | — | — |
| Web | Swap, pools, liquidez, treasury con RPC + deployment válido | Algunas métricas sin indexer | Enterprise webhooks / market maker UI |
| Next `/api/*` | Quote, build-swap, deployment, tokens on-chain cuando `NEXT_PUBLIC_RESERVEX_DATA_SOURCE=onchain` | — | — |
| Express `:4000` | Health, chain-status, treasury, quote pool directo, liquidity/analytics desde snapshot | `/arbitrage/opportunities` redirige semánticamente a Next | — |
| Indexer | Snapshot JSON + loop; perfiles localhost/cdk | Postgres opcional | — |
| Admin | Lecturas y keys mock acotadas | Mutaciones protocolo sin contrato admin dedicado | — |
| Gaps testnet pública | Oráculos, exploradores estables, monitoreo 24/7, timelock en prod | | |
| Gaps mainnet | Auditoría externa, multisig ops, TVL, cumplimiento jurisdiccional | | |

Validación reproducible del toolchain (sin deploy destructivo): `make dev-e2e-check` o `npm run dev:e2e-check` (compile, tests Hardhat, JSON deployments + direcciones críticas, ABIs generados, `tsc` web). Opcional: `CHECK_API_HEALTH=1` con API levantada. Variables RPC: si definís `RESERVEX_RPC_URL` / `RESERVEX_CDK_L2_RPC_URL`, el script prueba `eth_chainId`.

## Requisitos

- Node.js 20+
- npm
- (Opcional) PostgreSQL para indexer futuro

## Instalación

```bash
cd "RESERVA X"
cd contracts && npm install --legacy-peer-deps
cd ../apps/web && npm install
```

## Variables de entorno

- **Contratos**: copiá `contracts/.env.example` si lo creás localmente con RPC / claves de verificación (solo testnets).
- **Frontend**: copiá `apps/web/env.example` → `apps/web/.env.local` y pegá direcciones tras el deploy.

## Contratos (Hardhat)

```bash
cd contracts
npm run compile
npm run test
```

Levantar nodo local:

```bash
npx hardhat node
```

En otra terminal, deploy:

```bash
npm run deploy:local
```

El deploy local ahora hace bootstrap completo:

- despliega contratos core;
- despliega y mintea `mUSDC`, `mUSDT`, `mDAI`, `mWETH`;
- habilita tokens en `RiskManager`;
- crea pools iniciales;
- agrega liquidez seed;
- escribe `deployments/localhost.json` **y** actualiza `apps/web/src/generated/reservex-deployment-localhost.ts` + `reservex-deployment-cdk.ts` (shim `reservex-local.ts`).

Tras cambiar solo un JSON a mano, regenerá la carpeta `generated/`:

```bash
npm run sync:web-deployments
```

Scripts útiles:

```bash
npm run mint-mocks
npm run demo-swap
npm run demo-arbitrage
```

### Tokens mock y pools iniciales (MVP)

Tokens: `mUSDC`, `mUSDT`, `mDAI`, `mWETH`. Pares sugeridos:

- mUSDC / mUSDT  
- mUSDC / mDAI  
- mUSDT / mDAI  
- mWETH / mUSDC  

## Frontend (Next.js)

```bash
cd apps/web
npm run dev:reservex
```

Abre **http://localhost:3010**. Para que la UI use el deployment correcto según la wallet:

- `NEXT_PUBLIC_RESERVEX_CDK_RPC_URL` + `NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID` al usar CDK.

### UI operativa y datos reales

- Tablero, pools, swap, tesorería y **Chain Ops** etiquetan la procedencia de los datos (on-chain, API, indexer, doc, no disponible, futuro). Detalle en [`docs/UI_ROUTE_AUDIT.md`](docs/UI_ROUTE_AUDIT.md).
- Implementación: `apps/web/src/lib/data-source/` y `DataSourceBadge`. Los gráficos usan **Recharts** solo con snapshots verificables (sin series inventadas).
- Opcional: `NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK=localhost|cdk` para forzar snapshot sin detectar chainId.

En el servidor Next (API routes): `RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk` elige `deployments/localhost.json` vs `reservexCdk.json` (o `RESERVEX_DEPLOYMENT_PATH` explícito).

- Ejecutable: **`OpenReserveX.command`** (doble clic) o `bash scripts/start-local.sh` desde la raíz.

## Flujo reproducible Hardhat (local)

1. `export PATH="/opt/homebrew/bin:$PATH"` (si usás Kurtosis en la misma máquina).
2. `cd contracts && npx hardhat node`
3. Otra terminal: `cd contracts && npm run deploy:local`
4. `cd ../apps/web && npm run dev:reservex`
5. Conectá wallet en **Hardhat Local / 31337** (cuenta del nodo). `NEXT_PUBLIC_RESERVEX_DATA_SOURCE=onchain` para priorizar datos reales en API.

## Flujo reproducible ReserveX Chain (CDK native-gas)

1. `make chain-up-native-gas` (primera vez en ARM: dejar prepull; puede tardar).
2. `make print-l2-env` → copiá RPC y chainId a `contracts/.env`, `apps/web/.env.local`.
3. `make contracts-deploy`
4. `npm run sync:web-deployments` en `contracts` si solo actualizaste JSON.
5. En `.env.local`: `RESERVEX_DEPLOYMENT_PROFILE=cdk`, `NEXT_PUBLIC_RESERVEX_CDK_RPC_URL`, `NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID`, `RESERVEX_RPC_URL` alineado al L2.
6. `make indexer-start`, `make api-start`, `make web-dev` (en terminales separadas).

Si Kurtosis falla en “Funding accounts on L2” pero `cast chain-id` responde, la red puede estar usable; verificá saldo RXG del deployer antes de transacciones.

## API mock (empresas)

Rutas bajo `http://localhost:3010/api/...` (puerto por defecto de ReserveX; configurable con `PORT`) — ver `API.md`.

Para indexar eventos locales:

```bash
make indexer-start-localhost
# o CDK (definí INDEXER_RPC_URL al L2):
make indexer-start-cdk
# estado del snapshot en disco:
make indexer-status
```

Perfil por variable (alineado a Next): `RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk`; prioridad: `RESERVEX_DEPLOYMENT_PATH` al JSON. Índice continuo: `cd apps/indexer && INDEXER_LOOP=1 npm run start:loop`. Reset: `npm run index:reset`.

## Explorer links (futuro)

BaseScan / Etherscan: usar variables `NEXT_PUBLIC_BASESCAN_URL`, `NEXT_PUBLIC_ETHERSCAN_URL` para enlazar txs en UI (aún placeholder).

## Testnet beta controlada

Guía: `TESTNET_BETA.md`.

```bash
cd contracts
npm run deploy:base-sepolia
RECIPIENT=0xWallet AMOUNT=10000 npm run mint-mocks:base-sepolia
```

Solo testnet, sin mainnet y sin valor real.

## ReserveX Chain (appchain / L2 futura)

- Visión y políticas: **`RESERVEX_CHAIN.md`**
- Gas nativo **RXG** (CDK / Kurtosis): **`docs/RXG_NATIVE_GAS.md`**, `make chain-up-native-gas`, `make print-l2-rpc`
- Configuración mock: **`chain-config/`**
- MEV: **`MEV_POLICY.md`**
- Bridge: **`BRIDGE_ARCHITECTURE.md`**
- Explorador / indexer: **`indexers/`**

## Documentación interna

- `USER_GUIDE.md`
- `ADMIN_GUIDE.md`
- `ENTERPRISE_API_GUIDE.md`
- `ARBITRAGE_ENGINE.md`
- `TREASURY_MODEL.md`
- `RESERVEX_CHAIN.md`
- `ARCHITECTURE.md`
- `PROTOCOL_OVERVIEW.md`
- `SMART_CONTRACTS.md`
- `API.md`
- `RISK_MODEL.md`
- `ROADMAP.md`
- `SECURITY_NOTES.md`
- `DISCLAIMER.md`

## Productos

1. ReserveX Swap  
2. ReserveX Pools  
3. ReserveX Router  
4. ReserveX Arb  
5. ReserveX API  
6. ReserveX Treasury  
7. ReserveX Analytics  
8. ReserveX Risk  
