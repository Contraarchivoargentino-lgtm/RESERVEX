# REALITY CHECK DEL PROYECTO

> Auditoría técnica **ReserveX (monorepo)** a mayo 2026. Objetivo: separar **datos reales**, **locales**, **mock** y **simulados** sin asumir que la UI implica verdad on-chain.

---

## 1. Estado general

**Clasificación: *demo funcional + prototipo local*, con piezas listas para testnet a condición de configuración; *no listo para producción pública* sin completar entorno, RPC públicos, deployments firmados y endurecimiento operativo.**

| Fase | ¿Aplica hoy? | Notas |
|------|----------------|-------|
| Prototipo local | **Sí** | Hardhat 31337, `deployments/localhost.json`, mocks en API si `NEXT_PUBLIC_RESERVEX_DATA_SOURCE` ≠ `onchain`. |
| Demo funcional | **Sí** | UI + contratos + CDK (`reservexCdk.json`) cuando RPC y env están alineados. |
| Staging incompleto | **Sí** | No hay un único `APP_ENV` histórico; ahora se centraliza (ver `apps/web/src/config/`). |
| Listo para testnet | **Parcial** | Requiere RPC testnet, deployment JSON no-localhost, `APP_ENV=testnet`, sin mocks. |
| Listo para producción | **No** | Faltan validaciones operativas completas, posibles datos demo en `/api/analytics`, admin MVP, indexer opcional. |

---

## 2. Datos reales vs datos simulados

| Módulo | Archivo(s) | Dato mostrado | Origen real | real / mock / local / hardcode | Acción necesaria |
|--------|------------|---------------|-------------|----------------------------------|------------------|
| Chain status | `api/chain-status/route.ts` | Bloque, gas, chainId | RPC vía `viem` (`RESERVEX_RPC_URL` o caídas de env) | **Real** si RPC responde; **falla** si no hay URL | Configurar RPC; en prod validar `APP_ENV`. |
| Deployment snapshot | `api/deployment/route.ts` | Contratos, pools, tokens | `deployments/*.json` según perfil | **Real respecto al archivo**; archivo puede ser **local** | En testnet/prod prohibir `localhost.json` (guard). |
| Pool health | `api/pool-health`, `lib/pool-health/*` | Score pools | Mix RPC + deployment | **Mixto** | Documentar dependencias. |
| Pools list UI | `hooks/use-reservex-pools.ts` | Lista pools | Contratos + `/api/pools` o **MOCK_POOLS** | **Real o mock** según `allowMockData()` | `APP_ENV=testnet|production` → sin mocks. |
| Risk API | `api/risk/route.ts` | Tabla riesgo | On-chain o **MOCK_POOLS/MOCK_TOKENS** | **Condicional** | Misma regla de mocks. |
| Tokens API | `api/tokens/route.ts` | Tokens | Mock o indexer | **Condicional** | — |
| Quote / build-swap | `api/quote`, `api/build-swap` | Calldata | Contratos o ramas demo | **Condicional** | Revisar con `allowMockData`. |
| Analytics | `api/analytics/route.ts` | TVL display, pools rows, `swaps24hMock` | `getAdminMetricsSnapshot` + **MOCK_POOLS** + **3124** | **Mayormente modelo/demo** | En no-local: excluir filas mock (implementado en código). |
| Arbitrage API | `api/arbitrage/opportunities` | Oportunidades | Indexer o motor **mock** | **Condicional** | — |
| Economics snapshot | `api/economics/snapshot` | Campañas | **sample-campaigns.json** | **Fixture estático** | Marcar como demo. |
| Portfolio página | `app/portfolio` | Tokens tabla | **MOCK_TOKENS** | **Mock** | Solo local. |
| Enterprise MM | `enterprise/market-maker` | Profundidad | **MOCK_DEPTH_EXAMPLE** | **Hardcode** | Solo con `allowMockData`. |
| Wallet / wagmi | `lib/wagmi-config.ts` | Red cliente | Env CDK + hardhat + base | **Real** respecto a env | — |

**Leyenda:** *Real* = lectura de cadena o archivo de deployment explícito; *mock* = datos de desarrollo; *local* = depende de máquina o `localhost.json`.

---

## 3. Dependencias de localhost / 127.0.0.1 / `deployments/localhost.json`

**Patrones detectados (no exhaustivo línea a línea; usar `rg 'localhost|127\.0\.0\.1'`)**

| Área | Ubicación | Uso |
|------|-----------|-----|
| Next dev | `next.config.mjs` | CSP `connect-src` localhost; `allowedDevOrigins`. |
| Web server deployment default | `apps/web/src/lib/server-deployment-path.ts` | Default `localhost.json`. |
| Web RPC default ejemplo | `apps/web/env.example` | `RESERVEX_RPC_URL=http://127.0.0.1:8545`. |
| Server chain | `apps/web/src/lib/server-chain.ts` | Fallback chainId 31337 en no-prod. |
| Express API | `apps/api/src/index.ts` | URLs ejemplo 3010/4000/8545. |
| Indexer | `apps/indexer/*` | RPC default 8545. |
| Hardhat | `contracts/hardhat.config.ts` | Red localhost. |
| Scripts | `scripts/*.mjs`, `demo-full-local.mjs`, `health-check.mjs` | Comprobaciones locales. |
| Deployments | `deployments/localhost.json` | **Fuente** del snapshot “local”. |
| Generados | `apps/web/src/generated/reservex-deployment-localhost.ts` | Snapshot TS desde JSON. |

---

## 4. Estado de backend/API (Next `apps/web`)

| Ruta | Método | Origen datos | Estado típico | Riesgo |
|------|--------|--------------|---------------|--------|
| `/api/chain-status` | GET | RPC | 502 si RPC cae | Medio |
| `/api/deployment` | GET | JSON disk | 404 si falta archivo | Bajo |
| `/api/pool-health` | GET | Mixto | 500 si error interno | Medio |
| `/api/pools` | GET | Mock o DB/RPC | Variable | Mock en dev |
| `/api/tokens` | GET | Mock/API | Variable | — |
| `/api/quote` | GET/POST | Contrato/mock | Variable | Alto si mock en prod |
| `/api/build-swap` | POST | Contrato/mock | Variable | Alto |
| `/api/build-arbitrage` | POST | Idem | Variable | Alto |
| `/api/arbitrage/opportunities` | GET | Mock/indexer | Variable | — |
| `/api/liquidity` | GET | Idem | Variable | — |
| `/api/treasury` | GET | Indexer si no mock | 503 sin indexer | Documentado |
| `/api/risk` | GET | On-chain/mock | Variable | — |
| `/api/routes` | GET | Mock/router | Variable | — |
| `/api/analytics` | GET | **Mock + métricas** | Siempre “lite” | **Alto narrativo** |
| `/api/economics/snapshot` | GET | sample JSON | Demo | Bajo si etiquetado |
| `/api/contract-bytecode` | GET | RPC | Depende RPC | — |
| `/api/admin/*` | * | Sesión/cookie | Auth MVP | **Crítico** si expuesto |

**Nuevos (post-auditoría):** `/api/health`, `/api/runtime`, `/api/chain/status`, `/api/contracts/status`, `/api/pools/status`, `/api/deployment/status` — diagnóstico explícito `ok` + `warnings` + `errors`.

---

## 5. Estado blockchain/RPC

| Aspecto | Valor típico hoy | Origen |
|---------|------------------|--------|
| Chain client UI | CDK chainId env (p. ej. 2151908) o 31337 hardhat | `wagmi-config` + wallet |
| Chain servidor | `getServerChainId()` env o 31337 dev / 8453 prod default | `server-chain.ts` |
| RPC servidor | `RESERVEX_RPC_URL`, `INDEXER_RPC_URL`, fallbacks CDK | Env |
| Contratos | `NEXT_PUBLIC_*` o deployment JSON | Env + `deployments/*` |
| Tokens/pools | JSON + lecturas on-chain | Mixto |

**Si el panel muestra “reservexCdk” y chainId 2151908 con bloque y contratos, es coherente con archivo/CDK *si* el RPC responde; no implica mainnet ni liquidez externa verificada.**

---

## 6. Riesgos de publicación hoy

1. **Mocks y números de ejemplo** en `/api/analytics` (histórico) podían interpretarse como KPI reales.
2. **Default `localhost.json`** si no se setea `RESERVEX_DEPLOYMENT_PROFILE` / path en servidor.
3. **Admin** con cookie MVP; sin IP allowlist ni 2FA.
4. **CORS** opcional en APIs; revisar `RESERVEX_API_CORS_ORIGINS`.
5. **Secretos** en docs (`TESTNET_BETA.md` menciona placeholder `PRIVATE_KEY`) — no debe copiarse a prod.
6. **Indexer state JSON** en repo puede contener hashes de tx de dev.
7. **Sin `APP_ENV`** previo: difícil saber si una instancia es local o testnet solo mirando env sueltos.

---

## 7. Plan de migración

### Fase 1: Limpieza de mocks en rutas públicas
- Acotar mock a `APP_ENV=local`.
- Analytics sin filas `MOCK_POOLS` fuera de local.

### Fase 2: Configuración por entorno
- `APP_ENV` / `NEXT_PUBLIC_APP_ENV`: `local | testnet | production`.
- Variables documentadas en `.env.*.example`.

### Fase 3: Testnet real
- RPC URL público o VPC; `deployments/<testnet>.json`; validar chainId == JSON.

### Fase 4: Validaciones de producción
- `assertRpcReachable`, bytecode en contratos clave, sin localhost en URLs.

### Fase 5: Migración pública
- Hardening admin, observabilidad, WAF, secret store, auditoría contratos.

---

## 8. Checklist de producción

- [ ] `APP_ENV=production` y `NEXT_PUBLIC_APP_ENV=production` alineados.
- [ ] `RESERVEX_RPC_URL` sin `localhost` / `127.0.0.1` / puerto 8545 dev.
- [ ] Deployment JSON **no** `localhost.json`; path acordado al release.
- [ ] `NEXT_PUBLIC_RESERVEX_DATA_SOURCE=onchain`.
- [ ] `allowMockData()` falso (implícito por `APP_ENV`).
- [ ] `npm run check:production` y `npm run check:security` en CI.
- [ ] WalletConnect / router / sesión admin cumplen `next.config.mjs` sin skip.
- [ ] No secretos en repo; `.env` fuera de git.
- [ ] Admin detrás de auth fuerte + política de acceso.

---

## 9. Referencias de implementación (post informe)

- Config: `apps/web/src/config/`
- Validadores: `apps/web/src/lib/runtime/`
- Scripts: `apps/web/scripts/check-*.mjs`
- Seguridad pre-publicación: `docs/SECURITY_PREPUBLIC_CHECK.md`

*Este documento no sustituye una auditoría externa ni un pentest; describe el estado del código tal como está en el repo.*
