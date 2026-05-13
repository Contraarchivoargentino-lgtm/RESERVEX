# Auditoría E2E (Dev) — ReserveX

**Checklist maestro de producto, ops y gaps:** [`docs/RESERVEX_MASTER_CHECKLIST.md`](RESERVEX_MASTER_CHECKLIST.md) (estado real / lite / futuro y priorización “Ahora / Siguiente / Después”).

Resumen de **brechas corregidas** en la pasada de alineación mayo 2026 (no sustituye una auditoría de seguridad).

| Área | Problema | Mitigación |
|------|-----------|------------|
| Web generated | Un solo `reservex-local.ts` sobrescrito por último deploy | `reservex-deployment-localhost.ts` + `reservex-deployment-cdk.ts` + `deploymentForChainId()` / `useActiveReserveXDeployment()` |
| Server chainId | Default silencioso a Base (8453) en dev | `getServerChainId()` → 31337 en desarrollo sin env |
| Next deployment API | Default solo `localhost.json` | `RESERVEX_DEPLOYMENT_PROFILE` + `getServerDeploymentJsonPath()` |
| Express API | Default `reservexCdk.json` + RPC 51330 | `localhost` primero vía profile; RPC default 8545; `chainId` desde env o JSON |
| Paridad rutas | Faltaban `/liquidity`, `/analytics`, `/arbitrage` en :4000 | Rutas lite + `GET /meta` documentando BFF Next en :3010 |
| Contratos | `compile` con `;` | `&&` entre compile y export-abis |
| Web `/api/tokens` | Mock list como “onchain” | Lista desde `deployments/*.json` validado si no mock |
| Sync / generated | TS sin validar addresses | `assertDeploymentJsonForSync` en sync; `readServerDeploymentSnapshot` sin fallback silencioso |
| Indexer | `index:local` faltante en package.json | Scripts `index:local`, `indexer:start:*`, `indexer:status`; default profile `localhost` para JSON |
| Seguridad / toolchain | Pasadas manuales dispersas | `make security-all`, `docs/SECURITY_CHECKS.md`, workflow `.github/workflows/security.yml` |
| Deployments / RPC | chainId desalineado | `make validate-deployment`, `make health-check`, `make chain-security-check` |
| Check final | Manual | `make dev-e2e-check` |
| Web UI | Terminal / chain / docs | `/app/terminal`, `/app/live-status`, `/chain/*`, `/docs/*`, LP Cockpit dedicado; `docs/UI_UX_AUDIT.md` |
| Web UI | Gráficos / actividad sin indexer | `docs/UI_ROUTE_AUDIT.md`; Recharts solo con datos verificables; `activityFeed` vacío hasta indexer |

```bash
make dev-e2e-check
# o: npm run dev:e2e-check
# Con API en marcha: CHECK_API_HEALTH=1 make dev-e2e-check
```

- [ ] `contracts/.env`: `RESERVEX_CDK_*`, `DEPLOYER_PRIVATE_KEY`
- [ ] `apps/web/.env.local`: `RESERVEX_DEPLOYMENT_PROFILE`, `RESERVEX_RPC_URL`, `RESERVEX_CHAIN_ID`, `NEXT_PUBLIC_RESERVEX_CDK_*` si CDK
- [ ] Indexer: `RESERVEX_DEPLOYMENT_PATH` o path relativo coherente
- [ ] Express: mismo `RESERVEX_DEPLOYMENT_PROFILE` que Next si usás ambos

## Demo end-to-end

| Comando | Uso |
|---------|-----|
| `make full-local-demo` | Orquesta deploy `localhost` + `validate-deployment` si el RPC **8545** responde con chainId **31337**. |
| `make full-cdk-demo` | CDK: sin `RESERVEX_DEMO_ASSUME_CHAIN_UP=1` solo guía; con `1` intenta deploy `reservexCdk` + validar. |
| `make demo-status` | Resumen **OK/WARN/FAIL** sin exigir todo levantado. |
| `make demo-reset` | Limpieza con confirmación (`RESERVEX_DEMO_RESET_CONFIRM=1`). |

## Diagnóstico rápido

```bash
make demo-status
make health-check
make validate-deployment
RESERVEX_VALIDATE_ALL=1 make validate-deployment   # desde raíz Makefile (cd contracts interno)
make dev-e2e-check
```

Opciones útiles: `RESERVEX_SKIP_BYTECODE=1`, `RESERVEX_DEMO_STATUS_STRICT=1`, `RESERVEX_DEMO_WRITE_ENV_SUGGESTIONS=1` (CDK).
