# CDK_DEPLOYMENT.md — ReserveX Chain Devnet (Polygon Kurtosis CDK)

Este repo **no** vuelve a implementar el motor CDK: orquesta el paquete oficial [`0xPolygon/kurtosis-cdk`](https://github.com/0xPolygon/kurtosis-cdk) con el archivo [`chain/cdk/params.yml`](chain/cdk/params.yml) (OP Reth + Agglayer local + Blockscout opcional).

## Requisitos

1. **Docker** corriendo.
2. **Kurtosis CLI** instalado: [instalación](https://docs.kurtosis.com/install).
3. **Foundry** (`cast`) recomendado para leer `chain-id` y enviar txs.
4. Recursos: la devnet CDK consume RAM/CPU importantes (varios contenedores).

## Token nativo RXG (gas real vs símbolo en UI)

- **UI / wagmi**: podés mostrar **RXG** con `NEXT_PUBLIC_RESERVEX_CDK_*` aunque el nodo devuelva otro símbolo en metadatos.
- **Gas nativo real con ERC20 en L1**: el pack Kurtosis (rama actual) usa **`gas_token_enabled: true`** con **`sequencer_type: cdk-erigon`** (ver `.github/tests/other/gas-token/auto.yml` en el repo Polygon). El perfil **`make chain-up`** con `params.yml` sigue siendo **OP Reth** y **no** aplica gas token custom del CI. Guía: **[RXG_NATIVE_GAS.md](RXG_NATIVE_GAS.md)**.

```bash
make chain-up-native-gas
make print-l2-rpc
```

Si fallan imágenes o servicios, fijá **`RESERVEX_CDK_KURTOSIS_PKG`** a un commit compatible con ese test.

## Levantar la devnet

```bash
make chain-up
# o:
bash chain/cdk/scripts/chain-up.sh
```

Inspección:

```bash
make chain-status
kurtosis enclave inspect reservex-cdk
```

## RPC L2

Ver también [README.md](../README.md#estado-real-del-mvp-mayo-2026) y `make dev-e2e-check` para validar el repo tras cambios.

El nombre del servicio puede variar según la versión del pack. En documentación oficial suele usarse:

```bash
kurtosis port print reservex-cdk op-el-1-op-reth-op-node-001 rpc
```

Exportá:

```bash
export RESERVEX_CDK_L2_RPC_URL="$(kurtosis port print reservex-cdk op-el-1-op-reth-op-node-001 rpc)"
export RESERVEX_CDK_CHAIN_ID="$(cast chain-id --rpc-url "$RESERVEX_CDK_L2_RPC_URL")"
```

Replicá estos valores en `contracts` (`reservexCdk`), `apps/web` (`NEXT_PUBLIC_*` + `RESERVEX_RPC_URL` para APIs server), `apps/indexer` (`INDEXER_RPC_URL`). Para **cdk-erigon / native-gas**, el RPC público suele ser `cdk-erigon-rpc-001` → `make print-l2-rpc`.

## Blockscout

Con `additional_services: [blockscout, ...]` en `params.yml`:

```bash
make explorer-url
```

Si falla, listá puertos con `kurtosis enclave inspect reservex-cdk` y localizá el servicio Blockscout.

## Contratos ReserveX en L2

```bash
export RESERVEX_CDK_L2_RPC_URL=...
export RESERVEX_CDK_CHAIN_ID=...
export DEPLOYER_PRIVATE_KEY=...   # clave con fondos en L2 (ver README de Kurtosis para la admin key precargada)
cd contracts && npx hardhat run scripts/deploy-local.ts --network reservexCdk
```

Salida: `deployments/reservexCdk.json` y `apps/web/src/generated/reservex-local.ts`.

## Parar / resetear

```bash
make chain-down
make chain-reset   # down + up
```

## Agglayer / bridge productivo

`AGGLAYER_*` en `infra/.env.example` queda **deshabilitado** en local salvo que el pack levante servicios Agglayer accesibles y tengáis endpoints firmados. La UI no debe mostrar balances bridge falsos.

## Producción

El pack Kurtosis es **solo desarrollo y pruebas**, según la licencia y el README upstream. Producción real = despliegue CDK gestionado + auditorías + operación (fuera de este repo).
