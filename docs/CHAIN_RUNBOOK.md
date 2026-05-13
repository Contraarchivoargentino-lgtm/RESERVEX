# CHAIN_RUNBOOK — operación ReserveX Chain (devnet CDK)

## Demo CDK native-gas (Make)

1. Levantar red: `make chain-up-native-gas` (ver [CDK_DEPLOYMENT.md](CDK_DEPLOYMENT.md), [RXG_NATIVE_GAS.md](RXG_NATIVE_GAS.md)).
2. RPC y chainId: `make print-l2-env` o `make print-l2-rpc`; `cast chain-id --rpc-url <RPC>`.
3. Orquestación: `RESERVEX_DEMO_ASSUME_CHAIN_UP=1 RESERVEX_CDK_L2_RPC_URL=<RPC> make full-cdk-demo`  
   - Sin sobreescribir secretos: opcional `RESERVEX_DEMO_WRITE_ENV_SUGGESTIONS=1` genera `*.demo-suggested`.
4. Servicios: `make indexer-start-cdk`, `make api-start`, `make web-dev` con `RESERVEX_DEPLOYMENT_PROFILE=cdk` y env alineados.
5. Estado: `make demo-status`.

---

1. **Levantar devnet**: [CDK_DEPLOYMENT.md](CDK_DEPLOYMENT.md) — `make chain-up`, RPC, Blockscout. Para **gas nativo RXG** (`gas_token_enabled` + cdk-erigon): `make chain-up-native-gas`, luego `make print-l2-rpc` → [RXG_NATIVE_GAS.md](RXG_NATIVE_GAS.md).
2. **Postgres** (indexer/API): opcional `docker compose -f infra/docker-compose.yml up -d` **o** `DATABASE_URL` remoto (Neon/Supabase pooled); ver [RUN_WITHOUT_DOCKER.md](RUN_WITHOUT_DOCKER.md).
3. **Contratos**: `make contracts-deploy` con `RESERVEX_CDK_L2_RPC_URL`, `RESERVEX_CDK_CHAIN_ID`, `DEPLOYER_PRIVATE_KEY`.
4. **Indexer**: `INDEXER_RPC_URL=$RESERVEX_CDK_L2_RPC_URL`, `RESERVEX_DEPLOYMENT_PATH=deployments/reservexCdk.json` → `make indexer-start`.
5. **API**: `make api-start` (`API_PORT=4000`).
6. **Web**: `NEXT_PUBLIC_RESERVEX_CDK_RPC_URL`, `NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID`, `RESERVEX_DEPLOYMENT_PROFILE=cdk` (Next server elige `deployments/reservexCdk.json`).

**Funding L2**: si Kurtosis marca error en “Funding accounts on L2”, validá igual `eth_chainId` / `eth_blockNumber` al RPC. El deployer necesita saldo de **gas nativo (RXG)** en L2 para `make contracts-deploy`.

**Incidentes**: ver logs `make chain-logs`; reset duro `make chain-reset` (pierde estado L2 local).

**Agglayer/bridge prod**: sólo tras despliegue CDK gestionado; variables `AGGLAYER_*` en `infra/.env.example`.

## Estado del MVP (devnet)

Resumen ejecutivo en [README.md](../README.md#estado-real-del-mvp-mayo-2026). `make dev-e2e-check` valida compile, tests, deployments y typecheck sin pisar tu red.
