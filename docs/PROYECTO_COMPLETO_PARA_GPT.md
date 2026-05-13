# ReserveX — contexto completo del proyecto (para pegar en GPT)

Documento **resumen arquitectónico, operativo y de seguridad** del repo **RESERVA X**. Está pensado como **contexto único** al abrir otro chat: describe stack, módulos, rutas, entorno, riesgos conocidos y dónde profundizar en docs puntualmente.

---

## Cómo usar este documento

- **Implementar una feature**: leé primero `Qué es`, `Contratos principales`, `Aplicaciones` y la subsección que toque (web/API/indexer).
- **Operar la cadena CDK**: `Chain CDK / Kurtosis`, `Variables de entorno`, `Makefile (referencia rápida)`.
- **Seguridad / auditoría**: `Seguridad y hardening`, enlaces a `docs/SECURITY_AUDIT.md`, `docs/ACCESS_CONTROL_MATRIX.md`, `SECURITY_NOTES.md`.
- **Economía y admin**: `Economía y monetización`, ruta `/admin/economics`, `apps/web/src/lib/economics/`.
- **Frontend / datos / performance**: `Web — capa de datos, rendimiento y rutas`, `docs/WEB_PERFORMANCE_GUIDE.md`, `docs/WEB_PERFORMANCE_AUDIT.md`, `docs/UI_DATA_SOURCES.md`, `apps/web/src/lib/query/`.
- **Producto UI operativa**: `docs/RESERVEX_TERMINAL.md`, `docs/LIVE_STATUS.md`, `docs/LP_COCKPIT.md`, `docs/MARKET_MAKER_CONSOLE.md`, `docs/POOL_HEALTH_SCORE.md`, `docs/UI_UX_AUDIT.md`, `docs/UI_ROUTE_AUDIT.md`.

---

## Qué es

**ReserveX** es un MVP **no custodial**: el usuario opera con su propia wallet; el protocolo expone AMM/pools estilo **Uniswap v2**, **router**, **fee manager**, **tesorería** multi-bucket, **risk manager** (allowlist, pausa, límites por categoría), **ejecutor de arbitraje** acotado y **LP token** por pool. En desarrollo se usan **stablecoins mock** (`MockERC20`) y scripts de seed.

**Objetivo de producto** (alto nivel): liquidez estable, rutas de swap claras, arbitraje documentado como **informativo** hasta que haya datos y riesgo operativo bajo control, y tesorería on-chain con política explícita (sin prometer APY ni ingresos garantizados — ver docs de economía).

**Entornos soportados**:

| Entorno | Cadena típica | Notas |
|---------|----------------|--------|
| Hardhat in-process / nodo local | `localhost`, chainId **31337** | Deploy rápido, tests, UI local |
| Nodo propio en 8545 | `localhost` en `hardhat.config.ts` | Mismo flujo que arriba |
| ReserveX Chain (devnet) | Polygon **CDK + Kurtosis** (Docker) | L2; perfil opcional **gas nativo RXG** (ERC20 en L1 como gas token en L2 con pack native-gas) |
| Redes públicas (ej.) | Base Sepolia / Base | vía `contracts/hardhat.config.ts` y `deploy-production.ts` cuando aplique |

---

## Stack tecnológico

| Capa | Tecnología | Detalles prácticos |
|------|------------|-------------------|
| Contratos | Solidity **0.8.24**, Hardhat 2.x, **OpenZeppelin** 5.x | Tests con ethers v6 + chai; TypeChain para TS en scripts |
| Indexer | Node + TypeScript | Loop RPC → `apps/indexer/data/indexed-state.json`; reintentos y validación `chainId` vs deployment |
| API | Express, **Zod**; **`API_PORT`** default 4000 | `helmet`, rate limit, límite JSON; `GET /health`, `GET /meta`; errores sin stack en prod |
| Web | Next.js **14.2**, React 18, Tailwind **3.4**, **Wagmi 2.19 + RainbowKit + viem**, **TanStack Query 5**, **Recharts**, **Zustand** | Puerto **3010** (`npm run dev:reservex` desde `apps/web`); raíz `npm run dev` hace lo mismo; App Router + route handlers `src/app/api/*`; **bundle analyzer** `ANALYZE=1 npm run analyze` (`@next/bundle-analyzer`) |
| Monorepo | `pnpm-workspace.yaml` declara `apps/*` y `packages/*` | En la práctica: **`make install`** / `npm install` **por carpeta** (`contracts`, `apps/web`, `apps/api`, `apps/indexer`); raíz **no** lista workspaces en `package.json` pero orquesta scripts |
| Chain CDK | Kurtosis CLI + Docker | Pack configurable (`RESERVEX_CDK_KURTOSIS_PKG`); params en `chain/cdk/*.yml` |
| SDK | `@reservex/sdk` en `packages/sdk` | Helpers de validación de dirección/chainId; **no** firma tx ni maneja private keys |
| CI | GitHub Actions | `.github/workflows/security.yml` — compile/test contratos, solhint, slither opcional, `tsc` web/api/indexer |

---

## Mapa de carpetas (alto nivel)

```
RESERVA X/
├── Makefile                 # chain-up/down, deploy, indexer, dev-e2e-check, validate-deployment, security-all, health-check, chain-security-check
├── package.json             # scripts raíz: compile, test:contracts, dev:e2e-check, health-check, chain:* vía make
├── README.md                # instalación, flujos Hardhat/CDK, estado MVP
├── SECURITY_NOTES.md        # principios y secretos (no custodia, no claves en frontend)
├── TREASURY_MODEL.md        # puntero corto a docs/TREASURY_POLICY.md + paths TS
├── RESERVEX_CHAIN.md        # visión de cadena
├── RUNBOOK.md, ADMIN_GUIDE.md, USER_GUIDE.md, ENTERPRISE_API_GUIDE.md
├── deployments/             # localhost.json, reservexCdk.json, etc. — fuente para sync web + indexer
├── chain-config/            # metadatos chain / native token
├── chain/cdk/               # params *.yml, scripts (chain-up, print-l2-rpc, chain-security-check, …)
├── contracts/
│   ├── contracts/           # .sol (core + MockERC20 + RXGGasTokenL1)
│   ├── scripts/             # deploy-local, deploy-production, export-abis, sync-web-deployments, validate-deployment, lib/atomic-write-json
│   ├── test/                # ReserveXCore.test.ts, ReserveX.security.test.ts
│   ├── hardhat.config.ts
│   └── .env.example
├── apps/
│   ├── web/                 # Next: retail, admin, enterprise, chain, docs; API routes; generated/*; lib/query (TanStack keys)
│   │   └── src/lib/query/   # query-keys.ts, query-config.ts, fetch-utils.ts — cache e invalidación unificada
│   ├── api/                 # Express REST
│   └── indexer/             # indexación; atomic-json.ts
├── packages/sdk/
├── infra/docker-compose.yml # Postgres opcional
├── docs/                    # CDK, seguridad, economía, incident response, monitoring, …
├── scripts/                 # dev-e2e-check.mjs, health-check.mjs, start-local.sh, …
└── .github/workflows/       # security.yml, ci.yml (legacy paths posibles — alinear si unificás CI)
```

---

## Contratos principales (`contracts/contracts/`)

| Contrato | Rol | Notas de integración |
|----------|-----|----------------------|
| **ReserveXFactory** | Crear pools (par token0/token1) | Modo “curated” vs abierto según configuración; implicaciones de permissionless en `docs/SECURITY_AUDIT.md` |
| **ReserveXPool** | Reservas, mint/burn LP, swaps | Invariante tipo v2; fees vía FeeManager; riesgo vía RiskManager; pausa; documentación NatSpec sobre **MINIMUM_LIQUIDITY** donde aplique |
| **ReserveXRouter** | Swap/add/remove de liquidez para el usuario | Path multi-hop; deadline, `minAmountOut`, validación de `to` y montos; transfers desde el usuario |
| **ReserveXFeeManager** | `PoolFees` por clase de pool (totalBps y reparto lp/treasury/risk/growth) | Regla: componentes deben sumar `totalBps`; admin owner |
| **ReserveXRiskManager** | Tokens/pools: categoría, allow, pause, maxSwap, slippage sugerido | Los pools consultan antes de swap; arbitraje debe validar **cada hop** (no solo el primero) |
| **ReserveXTreasury** | Buckets: Treasury, RiskFund, GrowthFund, GovernanceFund | Depósitos/retiros con permisos owner; validaciones address(0)/amount; ver `docs/TREASURY_SECURITY.md` |
| **ReserveXArbitrageExecutor** | Ejecuta ruta de arbitraje con `minProfit`, share protocolo al GrowthFund | Crítico: validar pools, tokens, slippage max, profit; eventos de ejecución |
| **ReserveXLPToken** | ERC20 del pool | Supply vinculada a shares de liquidez |
| **MockERC20** | Tokens de prueba | Mint con validaciones (p. ej. no mint a address zero) |
| **RXGGasTokenL1** | Gas token L1 en perfil CDK native-gas | Despliegue L1 cuando el flujo lo requiere |

**Interfaces** en `contracts/contracts/interfaces/` alinean integraciones off-chain.

### Tests Solidity

| Archivo | Contenido típico |
|---------|------------------|
| `contracts/test/ReserveXCore.test.ts` | Flujos core del protocolo |
| `contracts/test/ReserveX.security.test.ts` | Validaciones defensivas, permisos, límites, rutas/arbitraje/treasury según hardening |

Comandos: `cd contracts && npx hardhat compile && npx hardhat test` (el script `security:all` también compila y corre solhint + slither si está instalado).

### Diagrama conceptual — fees en swap (alto nivel)

```mermaid
flowchart LR
  subgraph swap [Swap]
    P[ReserveXPool]
    FM[FeeManager]
    LP[LP]
    T[Treasury bucket]
    R[Risk bucket]
    G[Growth bucket]
  end
  P --> FM
  FM --> LP
  FM --> T
  FM --> R
  FM --> G
```

*(El arbitraje on-chain actual envía la fee de protocolo según el contrato del ejecutor; ver `docs/ARBITRAGE_REVENUE.md`.)*

---

## Redes Hardhat (`contracts/hardhat.config.ts`)

- **`reservexCdk`** — L2 Kurtosis: `RESERVEX_CDK_L2_RPC_URL`, `RESERVEX_CDK_CHAIN_ID`. Puede existir fallback en config; **la fuente de verdad es `cast chain-id --rpc-url <RPC>`** tras cada `chain-up`.
- **`reservexCdkL1`** — L1 del devnet: `RESERVEX_CDK_L1_RPC_URL`, `RESERVEX_CDK_L1_CHAIN_ID` (p. ej. deploy de `RXGGasTokenL1`).
- **`localhost` / `hardhat`** — desarrollo clásico (31337 en nodo Hardhat estándar).

---

## Scripts de deploy y sincronización

| Script / comando | Red típica | Qué hace |
|------------------|------------|----------|
| `scripts/deploy-local.ts` | `localhost` o `reservexCdk` | Deploy MVP, mocks, risk, pools seed; escribe `deployments/<slug>.json`; **escritura atómica** de JSON con backup `*.bak.*`; **opcional** `RESERVEX_EXPECT_CHAIN_ID` para abortar si el RPC reporta otro chainId |
| `scripts/deploy-production.ts` | Base (u otra red configurada) | Deploy “production” con mismas salvaguardas de escritura donde aplique |
| `scripts/sync-web-deployments.ts` | — | Regenera `apps/web/src/generated/reservex-deployment-*.ts` desde `deployments/*.json` |
| `scripts/deploy-rxg-l1-gas-token.ts` | `reservexCdkL1` | Gas token L1 fuera del bootstrap automático |
| `scripts/export-abis.ts` | — | Regenera `apps/web/src/generated/reservex-contract-abis.ts` (**cabecera** con timestamp / origen) |
| `scripts/validate-deployment.ts` | — | Valida JSON, chainId, bytecode en RPC, direcciones no cero — `make validate-deployment` o `npm run validate:deployment` en `contracts/` |

`make contracts-deploy` ejecuta: `npx hardhat run scripts/deploy-local.ts --network reservexCdk`.

---

## Chain CDK / Kurtosis

- **Enclave default**: `KURTOSIS_ENCLAVE=reservex-cdk`
- **Levantar**: `make chain-up` o `make chain-up-native-gas` (`RESERVEX_CDK_PROFILE=native-gas` → `params-native-gas.yml`)
- **Bajar**: `make chain-down` (atascos: `kurtosis enclave rm -f reservex-cdk`)
- **RPC L2**: `make print-l2-rpc` — script prueba servicios incl. **`cdk-erigon-rpc-001`** en native-gas
- **Chequeo de cadena**: `make chain-security-check` — Docker, Kurtosis, respuesta RPC, `eth_chainId`, coherencia básica (ver script en `chain/cdk/scripts/chain-security-check.sh`)
- **Variables útiles**: `RESERVEX_CDK_PARAMS_FILE`, `RESERVEX_CDK_WITH_EXPLORER=0`, `RESERVEX_CDK_SKIP_PREPULL=1`, `RESERVEX_CDK_KURTOSIS_PKG`
- **Apple Silicon**: `DOCKER_DEFAULT_PLATFORM=linux/amd64`; pre-pull amd64 en native-gas

Documentación: `docs/CDK_DEPLOYMENT.md`, `docs/CHAIN_RUNBOOK.md`, `docs/RXG_NATIVE_GAS.md`.

---

## Economía y monetización (política MVP)

**Sin APY prometido**, sin token nuevo de protocolo, sin lending on-chain como producto. La política vive en docs + TS compartido:

| Recurso | Descripción |
|---------|-------------|
| `docs/ECONOMIC_POLICY.md` | Principios y límites |
| `docs/TREASURY_POLICY.md` + `TREASURY_MODEL.md` | Buckets y flujos + punteros a código |
| `docs/INCENTIVES_POLICY.md` | Campañas y KPI |
| `docs/POOL_PROFITABILITY.md` | Modelo poolRevenue/cost/profit |
| `docs/API_MONETIZATION.md` | Planes API Free/Pro/Enterprise/MM |
| `docs/ARBITRAGE_REVENUE.md` | Implementación on-chain vs tabla objetivo |
| `apps/web/src/lib/economics/*` | `policy-fees`, `policy-risk`, `policy-arbitrage`, `pool-profitability`, `api-monetization`, snapshot builder |
| Admin **Economía** | `/admin/economics`; `GET /api/economics/snapshot` |

**Lane producto** “Fiat Token Future” se documenta como mapeo a `PoolFeeClass.Ecosystem` hasta existir enum dedicado en Solidity.

---

## Seguridad y hardening (resumen)

### Contratos y toolchain

- Validaciones `address(0)`, montos, path, `minProfit`, slippage acotado, pausa/riesgo en **arbitraje por hop**.
- Tests dedicados: `ReserveX.security.test.ts`.
- Análisis estático: **solhint** obligatorio en `security:all`; **Slither** vía `run-slither-if-present.cjs` (no rompe si no está instalado).
- Documentación: `docs/SECURITY_AUDIT.md` (severidad/estado/remediación), `docs/ACCESS_CONTROL_MATRIX.md`, `docs/TREASURY_SECURITY.md`, `docs/FEE_SECURITY.md`, `docs/RISK_SECURITY.md`, `docs/SECURITY_CHECKS.md`, `docs/SECRETS_MANAGEMENT.md`.

### Deploy y artefactos generados

- Escritura **atómica** de deployments + backups `*.bak.*`; validación opcional `RESERVEX_EXPECT_CHAIN_ID` en `contracts/.env.example`.
- Archivos TS bajo `apps/web/src/generated/` deben tratarse como **generados** (no editar a mano salvo emergencia; preferir sync).

### Frontend (`apps/web`)

- Navegación retail por bloques (overview, mercado, liquidez + **LP Cockpit**, protocolo, operaciones, infra) en `app-shell.tsx`.
- **Chain ops:** rutas `/chain/*` (dashboard, estado, RPC, contratos, deployment, gas, CDK, runbook) con `ChainAreaShell`. La app usuario redirige `/app/chain` → `/chain/dashboard`.
- **Docs públicos:** `/docs` (API, seguridad, economía, runbook, arquitectura).
- **Estado del sistema:** `SystemStatusBar`, `SystemHealthPanel`, `LiveStatusBoard` (live status + `/chain/status`).
- Componentes orientados a seguridad: p. ej. `security-banner`, avisos de **red** y **deployment**, `transaction-risk-summary`, `verified-deployment-badge`, confirmaciones **Admin danger zone** donde aplica.
- **Datos / UX institucional**: `DataSourceBadge`, `PageHeader`, `RefreshControl` (refresh manual + auto opcional con pausa si pestaña oculta), `LiveStatusBoard` / `SystemHealthPanel` / `SystemStatusBar`, `SectionErrorBoundary` en bloques pesados.
- Swaps y liquidez: tratar como exitosas las tx solo con **receipt** `status === "success"` (no inferir éxito solo del hash enviado).
- Auditoría de pantallas: `docs/UI_UX_AUDIT.md`; catálogo de primitivas: `docs/UI_COMPONENTS.md`; rutas y fuentes: `docs/UI_ROUTE_AUDIT.md`, `docs/UI_DATA_SOURCES.md`.

### API Express (`apps/api`)

- Middlewares de seguridad en `apps/api/src/security.ts` (helmet, rate limiting, límite de tamaño, trust proxy); errores sin stack en producción.

### Indexer (`apps/indexer`)

- Escritura atómica de JSON; reintentos RPC; alineación **deployment.chainId ↔ RPC**; doc `docs/INDEXER_SECURITY.md`.

### SDK (`packages/sdk`)

- `assertValidAddress`, `assertDeploymentChainMatches`, `readExplicitChainIdFromEnv`, `assertNoPrivateKeyInObject` — **no** firmar transacciones dentro del paquete.

### Operación y respuesta a incidentes

- `docs/MONITORING.md`, `docs/INCIDENT_RESPONSE.md` (runbooks: RPC caído, deployment incorrecto, indexer trabado, etc.).
- Chequeos: `make health-check`, `make dev-e2e-check`, `make validate-deployment`, `make security-all`.

### CI

- **`.github/workflows/security.yml`**: `hardhat compile`, `hardhat test`, `security:solhint`, `security:slither` (continúe-on-error), y `tsc --noEmit` en `apps/web`, `apps/api`, `apps/indexer`.
- **`ci.yml`**: puede referenciar rutas antiguas (`web/` vs `apps/web`); conviene **unificar** cuando el equipo lo decida.

---

## Aplicaciones

### Web — capa de datos (TanStack Query), rendimiento y superficie URL

**Ubicación**: `apps/web/src/lib/query/`, `apps/web/src/components/providers.tsx`, hooks y páginas que consumen la API Next.

| Archivo | Rol |
|---------|-----|
| `query-keys.ts` | Factories de claves: `chainKeys.status()`, `deploymentKeys.snapshot()`, `poolKeys.health()`, **`poolKeys.healthSummary()`** (solo conteo de filas para vistas ligeras — **nunca** el mismo `queryKey` con un `queryFn` que devuelva otra forma de datos), `analyticsKeys.snapshot()`, `riskKeys.snapshot()` / `riskKeys.snapshotAdmin()`, `arbitrageKeys.opportunities()` / `opportunitiesAdmin()`, `treasuryKeys.panel()`, `poolsApiKeys.bootstrap()` (fetch conjunto `/api/pools` + `/api/deployment` usado por `useReserveXPools`) |
| `query-config.ts` | `STALE.*` (p. ej. `chainStatus`, `poolHealth`, `deployment`, `poolsApi`, `analytics`, `risk`, `treasury`, `default`) y `GC_TIME` |
| `fetch-utils.ts` | `fetchWithTimeout` (~12s default), `safeJsonFetch`, `queryErrorMessage` |
| `providers.tsx` | `QueryClient`: `refetchOnWindowFocus: false`, `retry: 1`, `staleTime`/`gcTime` globales |

**Rendimiento (documentado en repo)**: `docs/WEB_PERFORMANCE_GUIDE.md` (política A/B/C, refresh, lazy, medición, `ANALYZE=1 npm run analyze`), `docs/WEB_PERFORMANCE_AUDIT.md` (auditoría por ruta). En código: debounce en swap (~400 ms para quote on-chain), imports dinámicos de Recharts y paneles del dashboard, terminal por **tabs** (Overview vs Pools) con auto-refresh opcional que respeta `document.hidden`, paginación en tablas (pools, audit logs, MM), `SectionErrorBoundary` en islas pesadas, ajustes de `backdrop-blur` en shells para móvil / `prefers-reduced-motion`.

**Catálogo de rutas de UI** (`src/app`): portada `/`; **área app** `/app/dashboard`, `swap`, `pools`, `pools/[id]`, `liquidity`, `liquidity/add`, `liquidity/remove`, `lp-cockpit`, `arbitrage`, `treasury`, `risk`, `analytics`, `terminal`, `live-status`, `portfolio`, `history`, `risk-warnings`, `settings`, `mapa`, `docs`, `enterprise-api`, `chain`; **admin** `/admin/login`, `/admin` (dashboard), `economics`, `pools`, `tokens`, `fees`, `treasury`, `risk`, `arbitrage`, `api`, `analytics`, `audit-logs`, `chain`, `settings`; **enterprise** `/enterprise`, `dashboard`, `docs`, `keys`, `webhooks`, `market-maker`, `reports`, `status`; **chain ops** `/chain/dashboard`, `status`, `rpc`, `contracts`, `deployment`, `gas`, `cdk`, `runbook`; **docs públicos** `/docs`, `api`, `security`, `economics`, `runbook`, `architecture`. Redirects en `next.config.mjs`: p. ej. `/app/enterprise-api` → `/enterprise`, `/admin/api-keys` → `/admin/api`, `/enterprise/api-keys` → `/enterprise/keys`.

**Next — build y tooling**: `next.config.mjs` exige variables de producción (`NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`, `NEXT_PUBLIC_RESERVEX_ROUTER`, sesión admin o Upstash) cuando `NODE_ENV=production` salvo **`SKIP_PRODUCTION_ENV_CHECK=1`**. El script **`npm run build` en la raíz del monorepo** ya exporta ese skip para que el proyecto **compile sin .env de producción completo**; usá **`npm run build:production`** cuando quieras validar el gate real antes de un deploy. Limpieza de artefactos: `cd apps/web && npm run clean` (evita errores tipo `Cannot find module './1682.js'` por caché rota). **`ANALYZE=1`**: activa `@next/bundle-analyzer`. Otros: `RESERVEX_NEXT_DIST_TMP`, `RESERVEX_ENABLE_HSTS`, `RESERVEX_DISABLE_CSP`, CSP y headers de seguridad.

### `apps/web` (Next.js, puerto **3010**, script `npm run dev:reservex`)

**Superficies**:

- **Retail**: dashboard (panel de salud del sistema), swap, pools, centro de liquidez, add/remove, **LP Cockpit**, portfolio, settings, terminal, live-status, analytics, treasury, risk, arbitraje.
- **Admin**: métricas, **Economía** (`/admin/economics`), pools, tokens, fees, treasury, risk, arbitrage, API keys, audit logs, chain. El login admin **no sustituye** la firma on-chain para acciones del protocolo. Alias **`/admin/dashboard`** = `/admin`.
- **Enterprise**: dashboard, documentación integrada, keys (alias **`/enterprise/api-keys`**), webhooks, market maker, **informes** (`/enterprise/reports`, futuro explícito), **estado** (`/enterprise/status`).
- **Chain (operador)**: **`/chain/*`** — dashboard consolidado, estado vivo, RPC, contratos, deployment, gas, CDK, runbook.
- **Docs**: **`/docs/*`** índice público enlazando Markdown del repo.

**Cliente on-chain**: `wagmi-config.ts`, `lib/active-deployment.ts`, `useActiveReserveXDeployment`, `onchain-read.ts`, hooks `use-reservex-*`.

**Snapshots y ABIs**: `src/generated/reservex-deployment-localhost.ts`, `reservex-deployment-cdk.ts`, `reservex-local.ts`, `reservex-contract-abis.ts`.

**Servidor Next (API routes)**: `RESERVEX_DEPLOYMENT_PROFILE=localhost|cdk` o `RESERVEX_DEPLOYMENT_PATH` → `lib/server-deployment-path.ts`, `lib/server-read-deployment.ts`.

#### Route Handlers `src/app/api/*` (lista verificada en repo)

| Ruta | Uso típico |
|------|------------|
| `quote/`, `build-swap/`, `build-arbitrage/` | Cotización y armado de transacciones (servidor no firma) |
| `arbitrage/opportunities/` | Oportunidades (disclaimers; no promesa de profit) |
| `chain-status/`, `deployment/` | Estado de red y artefactos de deployment |
| `pool-health/` | Salud de pools (snapshot; RPC ± indexer según config) |
| `treasury/`, `pools/`, `liquidity/`, `tokens/`, `risk/` | Lecturas protocolo / alineadas a indexer |
| `analytics/` | Métricas agregadas |
| `routes/` | Utilidad de rutas |
| `economics/snapshot/` | Snapshot para admin economía |
| `contract-bytecode/` | Inspección de bytecode en RPC |
| `admin/login`, `admin/logout`, `admin/metrics`, `admin/api-keys`, `admin/audit-logs` | Panel admin MVP |

*`apps/web` declara dependencia **`pg`** (Postgres) para rutas server-side que lo requieran si está configurado.*

*(Endurecimiento exhaustivo con Zod en **cada** ruta puede ser deuda explícita — el endurecimiento HTTP “duro” del stack paralelo está en Express; ver `docs/SECURITY_AUDIT.md`.)*

### `apps/api` (Express, variable **`API_PORT`**, default **4000**)

- **`GET /health`**, **`GET /meta`**: salud y matriz Next vs Express.
- Lecturas de deployment y RPC alineadas a `RESERVEX_DEPLOYMENT_PROFILE` / path (igual filosofía que Next server).
- **`GET /arbitrage/opportunities`** puede ser stub o redirección semántica hacia Next según versión; el motor “rico” suele vivir en Next.

### `apps/indexer`

- Estado en `apps/indexer/data/indexed-state.json` (y scripts de status).
- Comandos típicos: `npm run index:local`, `indexer:start:localhost`, `indexer:start:cdk`, `indexer:status`; Makefile: `indexer-start-localhost`, `indexer-start-cdk`.
- Prioridad deployment: `RESERVEX_DEPLOYMENT_PATH` → `RESERVEX_DEPLOYMENT_PROFILE`.

### `packages/sdk`

- Entry `src/index.ts`; depende de **viem**.
- Pensado para integradores: validar direcciones y chainId antes de armar calldata en apps externas.

---

## Variables de entorno (referencia ampliada)

### `contracts/.env` (plantilla `contracts/.env.example`)

| Variable | Propósito |
|----------|-----------|
| `RESERVEX_CDK_L2_RPC_URL`, `RESERVEX_CDK_CHAIN_ID` | L2 CDK |
| `RESERVEX_CDK_L1_RPC_URL`, `RESERVEX_CDK_L1_CHAIN_ID` | L1 CDK |
| `DEPLOYER_PRIVATE_KEY` / `PRIVATE_KEY` | Solo testnet / dev — **nunca** en frontend ni `NEXT_PUBLIC_*` |
| `BASE_*` RPC / `BASESCAN_API_KEY` | redes Base si se usan |
| `RESERVEX_EXPECT_CHAIN_ID` | Opcional: falla deploy si el RPC no coincide |

### `apps/web/.env.local` (plantilla `apps/web/env.example`)

| Variable | Propósito |
|----------|-----------|
| `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | Requerido en build prod (salvo skip explícito) |
| `RESERVEX_DEPLOYMENT_PROFILE` / `RESERVEX_DEPLOYMENT_PATH` | Elegir `deployments/*.json` en servidor |
| `NEXT_PUBLIC_RESERVEX_CDK_RPC_URL`, `NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID` | Cliente wagmi hacia CDK |
| `NEXT_PUBLIC_RESERVEX_ACTIVE_NETWORK` | Forzar snapshot `localhost` \| `cdk` |
| `NEXT_PUBLIC_RESERVEX_DATA_SOURCE` | `onchain` recomendado para datos reales |
| `RESERVEX_RPC_URL`, `RESERVEX_CHAIN_ID` | RPC server-side para reads en API routes |
| `RESERVEX_ADMIN_PASSWORD`, `RESERVEX_ADMIN_SESSION_SECRET`, Upstash | Admin MVP / sesiones |
| `RESERVEX_API_ENFORCE_KEYS`, `RESERVEX_API_CORS_ORIGINS` | Endpoints sensibles y CORS |
| `SKIP_PRODUCTION_ENV_CHECK` | `1` omite validaciones estrictas de env en `next.config.mjs` (build/lint local sin todos los secrets de prod) |
| `ANALYZE` | `1` con `npm run analyze` habilita `@next/bundle-analyzer` |
| Explorers públicos | `NEXT_PUBLIC_ETHERSCAN_URL`, `NEXT_PUBLIC_BASESCAN_URL` |

**Regla de oro**: nada de **private keys** bajo `NEXT_PUBLIC_*`. Ver `docs/SECRETS_MANAGEMENT.md` y `SECURITY_NOTES.md`.

### Indexer / API

- Cada app puede tener `.env.example` en su carpeta: revisar `apps/indexer` y `apps/api` para RPC, puerto y flags.

---

## Makefile (referencia rápida)

| Target | Acción |
|--------|--------|
| `install` | `npm install` en contracts, web, indexer, api |
| `chain-up` / `chain-up-native-gas` / `chain-down` | Kurtosis CDK |
| `contracts-build`, `contracts-test`, `contracts-deploy`, `contracts-deploy-local` | Hardhat |
| `sync-web-deployments` | TS desde JSON |
| `indexer-start-localhost`, `indexer-start-cdk`, `indexer-status` | Indexer |
| `api-start`, `web-dev` | Dev servers |
| `dev-e2e-check` | `node scripts/dev-e2e-check.mjs`: compile + test contracts, valida JSON deployments, `generated/*`, `tsc` web; **`CHECK_API_HEALTH=1`** prueba `GET :4000/health` si Express está arriba |
| `validate-deployment` | Valida deployments + RPC |
| `security-all` | Contratos: compile + test + solhint + slither si existe |
| `health-check` | RPC, despliegue, API/indexer según implementación del script |
| `chain-security-check` | Docker + Kurtosis + chainId |
| `print-l2-env`, `print-l2-rpc`, `print-gas-token-l1` | Operación CDK |

---

## Flujos típicos

### Solo Hardhat local

1. `npx hardhat node` (u otro nodo en 8545)
2. `make contracts-deploy-local` o `cd contracts && npm run deploy:local`
3. `cd apps/web && npm run dev:reservex` con `.env.local` coherente (`RESERVEX_DEPLOYMENT_PROFILE=localhost`, RPC 8545 si aplica)

### ReserveX Chain (Kurtosis) + contratos

1. `make chain-down` (limpio) → `make chain-up-native-gas` (primera vez en ARM: paciencia con prepull)
2. `make print-l2-env` → copiar RPC y chainId verificado a `contracts/.env` y `apps/web/.env.local`
3. `make contracts-deploy`
4. Opcional: `make indexer-start-cdk`, `make api-start`, `make web-dev`

### Verificación antes de commitear o de una demo

- `make dev-e2e-check` o `npm run dev:e2e-check`
- Con API levantada: `CHECK_API_HEALTH=1 make dev-e2e-check` (según script)

---

## Arranque, build y fallos frecuentes

| Síntoma | Causa habitual | Qué hacer |
|---------|----------------|-----------|
| `npm run build` en la **raíz** falla con `Producción: definí NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID` | `next.config.mjs` aplica chequeos estrictos cuando `NODE_ENV=production` (el `next build` lo fuerza) y no hay un `.env` completo para prod | Desde la raíz, **`npm run build`** ya ejecuta la web con **`SKIP_PRODUCTION_ENV_CHECK=1`** (build local/CI sin todos los secretos). Para un artefacto de **producción real**, usá **`npm run build:production`** con `apps/web/.env` / variables de despliegue completas (WalletConnect, router, sesión admin o Upstash). |
| `Cannot find module './NNNN.js'` durante *Collecting page data* | Caché **`.next`** incompleta o corrupta (build interrumpido, dos builds en paralelo, etc.) | `cd apps/web && npm run clean` (script `scripts/clean-next.mjs`, también limpia el `distDir` temporal si usaste `RESERVEX_NEXT_DIST_TMP=1`) y volvé a **`npm run build`**. Desde la raíz: **`npm run clean:web`**. |
| `npm run lint` en `apps/web` falla por el mismo gate de producción | Next carga `next.config.mjs` | `SKIP_PRODUCTION_ENV_CHECK=1 npm run lint` o, desde la raíz, **`npm run lint`**. |
| La web no levanta / “no anda” tras clonar | Dependencias no instaladas en `apps/web` | `make install` o `cd apps/web && npm install`; luego **`npm run dev`** (raíz) o **`make web-dev`**. Puerto **3010**. |

**Scripts útiles en la raíz** (`package.json`): `dev`, `build` (web + skip de gate local), **`build:production`** (web sin skip), **`lint`**, **`clean:web`**, `compile`, `test:contracts`, `dev:e2e-check`, `health-check`.

---

## Archivos generados / artefactos

- `contracts/artifacts/`, `contracts/cache/`, `contracts/typechain-types/`
- `deployments/*.json` (+ backups `*.bak.*` si el script los creó)
- `apps/web/src/generated/reservex-deployment-localhost.ts`, `reservex-deployment-cdk.ts`, `reservex-local.ts`, `reservex-contract-abis.ts`
- `apps/indexer/data/indexed-state.json`

**Política**: no commitear secretos; `.gitignore` debe cubrir `.env` y backups sensibles si aplica.

---

## Documentación en `docs/` y raíz (índice casi completo)

**Planificación y estado**

- `docs/RESERVEX_MASTER_CHECKLIST.md` — aciertos, gaps (producto, liquidez, AMM, arbitraje, treasury, API, ops, seguridad), priorización.

**Rendimiento web (Next)**

- `docs/WEB_PERFORMANCE_AUDIT.md` — auditoría por ruta (severidad, causa, fix).
- `docs/WEB_PERFORMANCE_GUIDE.md` — niveles A/B/C, refresh, query keys, medición, `ANALYZE=1`, validación.

**UI / producto operativo**

- `docs/UI_UX_AUDIT.md`, `docs/UI_COMPONENTS.md`, `docs/UI_ROUTE_AUDIT.md`, `docs/UI_DATA_SOURCES.md`
- `docs/RESERVEX_TERMINAL.md`, `docs/LIVE_STATUS.md`, `docs/LP_COCKPIT.md`, `docs/MARKET_MAKER_CONSOLE.md`
- `docs/POOL_HEALTH_SCORE.md`

**Economía y producto**

- `docs/ECONOMIC_POLICY.md`, `docs/TREASURY_POLICY.md`, `docs/TREASURY_OWNED_LIQUIDITY.md`, `docs/TREASURY_TRANSPARENCY.md`
- `docs/INCENTIVES_POLICY.md`, `docs/POOL_PROFITABILITY.md`, `docs/API_MONETIZATION.md`, `docs/ARBITRAGE_REVENUE.md`

**Seguridad y operación**

- `SECURITY_NOTES.md`, `docs/SECURITY_AUDIT.md`, `docs/SECURITY_CHECKS.md`, `docs/ACCESS_CONTROL_MATRIX.md`
- `docs/TREASURY_SECURITY.md`, `docs/FEE_SECURITY.md`, `docs/RISK_SECURITY.md`, `docs/INDEXER_SECURITY.md`, `docs/SECRETS_MANAGEMENT.md`
- `docs/MONITORING.md`, `docs/INCIDENT_RESPONSE.md`, `docs/PROTOCOL_DEFENSE_MODE.md`

**Cadena y despliegue**

- `docs/CDK_DEPLOYMENT.md`, `docs/CHAIN_RUNBOOK.md`, `docs/RXG_NATIVE_GAS.md`, `docs/PRODUCTION_MAINNET_BASE.md`
- `RESERVEX_CHAIN.md`, `RUNBOOK.md`

**Contexto para LLMs**

- `docs/PROYECTO_COMPLETO_PARA_GPT.md` — este archivo.

**Guías en raíz**

- `README.md`, `ADMIN_GUIDE.md`, `USER_GUIDE.md`, `ENTERPRISE_API_GUIDE.md`, `TREASURY_MODEL.md`
- `TESTNET_BETA.md`, `ROADMAP.md`, `docs/DEV_E2E_AUDIT.md`

---

## Estado real del MVP (resumen)

| Área | Real | Lite / stub |
|------|------|-------------|
| Contratos Hardhat/CDK | Sí | — |
| Web + wagmi + dual deployment | Sí | Enterprise webhooks/MM |
| Web — datos | TanStack Query unificado (`lib/query`), invalidación quirúrgica, `health` vs `healthSummary` | — |
| Web — rendimiento | Lazy charts, debounce swap, terminal por tabs, paginación tablas, bundle analyzer documentado | — |
| Next API quote / build / arb | Sí con deployment + datos | Mock con flags/documentado |
| Express API | Lecturas + seguridad HTTP básica | Subset vs Next |
| Indexer | Snapshot JSON + robustez | Postgres futuro |
| Admin | Lecturas, sesión MVP | Mutaciones protocolo = wallet + contrato |
| Seguridad repo | Tests security, validate-deployment, health-check, docs | Slither opcional local |

**Para testnet pública estable**: explorador, SLAs RPC, faucet/acceso, monitoreo. **Mainnet**: auditoría externa, multisig/timelock, cumplimiento — ver `RUNBOOK.md` y matriz de access control.

---

## Notas para GPT al ayudar en este repo

1. **ChainId CDK** frecuente en documentación: **2151908** — siempre revalidar con `cast chain-id` contra el RPC activo tras `chain-up`.
2. **Native-gas / RXG**: el “ETH” de la L2 es el gas token del pack; errores de funding en ARM no implican automáticamente RPC muerto — comprobar `eth_chainId`.
3. **Makefile + `chain/cdk/scripts`** son fuente de verdad para servicios Kurtosis y archivos `params*.yml`.
4. Cambiar entre **localhost** y **CDK** implica **redeploy**, actualizar **env**, **deployments** y **`npm run sync:web-deployments`** si solo se editó JSON.
5. Tras cambios grandes: `make dev-e2e-check` + `make validate-deployment` (con RPC) cuando esté disponible.
6. **No inventar** que datos mock son on-chain: respetar `NEXT_PUBLIC_RESERVEX_DATA_SOURCE` y disclaimers de arbitraje.
7. Para cambios en **interfaces públicas** de contratos: propagar tests, ABIs exportados, `generated`, indexer si cambian eventos, SDK y docs.
8. **TanStack Query**: usar siempre las factories de `query-keys.ts`; **no** registrar dos `queryFn` con respuestas incompatibles bajo el **mismo** `queryKey` (para conteos ligeros usar `poolKeys.healthSummary()`, no `poolKeys.health()`).
9. **`pnpm-workspace.yaml`** declara paquetes; **`package.json` raíz** no usa `workspaces` de npm — instalación por directorio o `make install`.
10. **Scripts raíz**: `npm run dev` → `apps/web` puerto **3010**; **`npm run build`** → build de web con **`SKIP_PRODUCTION_ENV_CHECK=1`** (local); **`npm run build:production`** → build estricto como en despliegue; **`npm run clean:web`** → borra `.next` (y dist temporal) en `apps/web`; contratos: `npm run compile` / `test:contracts`.
11. **Lint** de Next: desde la raíz **`npm run lint`** ya incluye `SKIP_PRODUCTION_ENV_CHECK=1`; dentro de `apps/web`, o manualmente `SKIP_PRODUCTION_ENV_CHECK=1 npm run lint`.

---

*Última ampliación (mayo 2026): scripts raíz `build` / `build:production` / `lint` / `clean:web`, sección **Arranque, build y fallos frecuentes** (WalletConnect gate, caché `.next`), stack web exacto (Next 14.2, Wagmi 2.19, TanStack Query 5, Recharts, Zustand), capa `lib/query` y patrones de rendimiento, catálogo de rutas UI/API Next, `poolKeys.healthSummary`, variables `SKIP_PRODUCTION_ENV_CHECK` / `ANALYZE` / `API_PORT`, índice ampliado de `docs/`, CI `security.yml`, y corrección de detalle en heading `apps/api`.*
