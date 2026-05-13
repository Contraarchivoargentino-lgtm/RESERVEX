.PHONY: install chain-up chain-up-native-gas chain-down chain-reset chain-logs chain-status explorer-url \
  contracts-build contracts-test contracts-deploy sync-web-deployments seed-tokens seed-pools seed-liquidity \
  indexer-start indexer-start-localhost indexer-start-cdk indexer-status dev-e2e-check validate-deployment security-all health-check chain-security-check \
  api-start web-dev full-start docker-up print-l2-env print-l2-rpc print-gas-token-l1 \
  prepull-native-gas-amd64 contracts-deploy-local \
  full-local-demo full-cdk-demo demo-status demo-reset

ROOT := $(abspath .)
export KURTOSIS_ENCLAVE ?= reservex-cdk

install:
	cd contracts && npm install
	cd apps/web && npm install
	cd apps/indexer && npm install
	cd apps/api && npm install

chain-up:
	bash chain/cdk/scripts/chain-up.sh

# CDK con gas nativo vía ERC20 L1 (RXG): ver docs/RXG_NATIVE_GAS.md y chain/cdk/params-native-gas.yml
chain-up-native-gas:
	RESERVEX_CDK_PROFILE=native-gas bash chain/cdk/scripts/chain-up.sh

chain-down:
	bash chain/cdk/scripts/chain-down.sh

chain-reset:
	bash chain/cdk/scripts/chain-reset.sh

chain-logs:
	bash chain/cdk/scripts/chain-logs.sh

chain-status:
	bash chain/cdk/scripts/chain-status.sh

explorer-url:
	bash chain/cdk/scripts/print-blockscout-url.sh

print-l2-env:
	@bash -c 'cd "$(ROOT)" && RPC="$$(bash chain/cdk/scripts/print-l2-rpc.sh 2>/dev/null || true)"; echo "export RESERVEX_CDK_L2_RPC_URL=$$RPC"; if [ -n "$$RPC" ] && command -v cast >/dev/null 2>&1; then echo "export RESERVEX_CDK_CHAIN_ID=$$(cast chain-id --rpc-url \"$$RPC\" 2>/dev/null || true)"; else echo "export RESERVEX_CDK_CHAIN_ID="; fi"

print-l2-rpc:
	bash chain/cdk/scripts/print-l2-rpc.sh

print-gas-token-l1:
	bash chain/cdk/scripts/print-gas-token-l1.sh

# Solo Apple Silicon / imágenes solo amd64: descarga previa (chain-up-native-gas ya lo hace salvo RESERVEX_CDK_SKIP_PREPULL=1)
prepull-native-gas-amd64:
	bash chain/cdk/scripts/prepull-cdk-native-gas-amd64.sh

contracts-build:
	cd contracts && npx hardhat compile && npx hardhat run scripts/export-abis.ts

sync-web-deployments:
	cd contracts && npx hardhat run scripts/sync-web-deployments.ts

contracts-test:
	cd contracts && npx hardhat test

contracts-deploy:
	cd contracts && npx hardhat run scripts/deploy-local.ts --network reservexCdk

seed-tokens: contracts-deploy
	@echo "Tokens ya están en deploy-local; usá mint acorde a scripts existentes (mint-mocks) apuntando a reservexCdk."

seed-pools: contracts-deploy

seed-liquidity: contracts-deploy

indexer-start:
	cd apps/indexer && npm run index:local

indexer-start-localhost:
	cd apps/indexer && npm run indexer:start:localhost

indexer-start-cdk:
	cd apps/indexer && npm run indexer:start:cdk

indexer-status:
	cd apps/indexer && npm run indexer:status

api-start:
	cd apps/api && npm run dev

web-dev:
	cd apps/web && npm run dev:reservex

docker-up:
	docker compose -f infra/docker-compose.yml up -d

full-start: docker-up chain-up contracts-deploy indexer-start
	@echo "Levantá web y API en otras terminales: make web-dev && make api-start"

contracts-deploy-local:
	cd contracts && npx hardhat run scripts/deploy-local.ts --network localhost

# Verificación no destructiva: compile, tests, deployments, generados, typecheck (ver scripts/dev-e2e-check.mjs)
dev-e2e-check:
	node scripts/dev-e2e-check.mjs

validate-deployment:
	cd contracts && npx hardhat run scripts/validate-deployment.ts

security-all:
	cd contracts && npm run security:all

health-check:
	node scripts/health-check.mjs

chain-security-check:
	bash chain/cdk/scripts/chain-security-check.sh

full-local-demo:
	node scripts/demo-full-local.mjs

full-cdk-demo:
	node scripts/demo-full-cdk.mjs

demo-status:
	node scripts/demo-status.mjs

demo-reset:
	node scripts/demo-reset.mjs
