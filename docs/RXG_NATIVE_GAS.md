# RXG como gas nativo en tu propia L2 (Polygon CDK / Kurtosis)

Objetivo: que en **L2** el activo que pagás en **fees de ejecución** sea un **token propio** (en ReserveX lo llamamos **RXG**), vía el mecanismo oficial del pack **`0xPolygon/kurtosis-cdk`**: gas token desplegado en **L1** y referenciado en la creación del rollup.

> No usamos Supabase ni Vercel: esto es **infra Docker + Kurtosis + contratos CDK**.

## Cómo lo modela Polygon CDK hoy (rama `main` del pack)

En los tests del repo upstream, el gas nativo custom usa:

| Parámetro | Valor |
|-----------|--------|
| `gas_token_enabled` | `true` |
| `sequencer_type` | `cdk-erigon` |
| `consensus_contract_type` | `cdk-validium` |
| Imágenes | Como en `.github/tests/other/gas-token/auto.yml` |

Referencia exacta en el pack:

- Auto (despliega token en L1 y configura rollup): **`/.github/tests/other/gas-token/auto.yml`**
- Pre-desplegado (vos pasás la dirección L1): **`/.github/tests/other/gas-token/pre-deployed.yml`**

En versiones viejas de documentación aparecía `zkevm_use_gas_token_contract`; **el pack actual usa `gas_token_enabled`**. Este repo sigue el YAML de CI de Polygon.

## Qué hay en ReserveX

| Archivo | Rol |
|---------|-----|
| [`chain/cdk/params-native-gas.yml`](../chain/cdk/params-native-gas.yml) | Perfil auto gas token + CDK Erigon/validium + pins de imagen (copiados del test upstream). |
| [`chain/cdk/params-native-gas-predeployed.yml`](../chain/cdk/params-native-gas-predeployed.yml) | Plantilla si ya tenés el ERC20 en L1: editá `gas_token_address`, `deploy_l1: false`. |
| [`chain/cdk/scripts/chain-up.sh`](../chain/cdk/scripts/chain-up.sh) | `RESERVEX_CDK_PROFILE=native-gas` o `RESERVEX_CDK_PARAMS_FILE=…`. |
| [`chain/cdk/scripts/print-l2-rpc.sh`](../chain/cdk/scripts/print-l2-rpc.sh) | Descubre RPC L2 (op-reth **o** zkevm/cdk-erigon según enclave). |
| [`chain/cdk/scripts/print-gas-token-l1.sh`](../chain/cdk/scripts/print-gas-token-l1.sh) | Intenta leer `gasTokenAddress` de `/opt/zkevm/create_rollup_parameters.json`. |
| [`chain-config/native-token.ts`](../chain-config/native-token.ts) | Especificación simbólica **RXG** (nombre/decimales). |

Los perfiles **`params.yml` / `params-core.yml`** del repo siguen siendo **OP Reth** (devnet rápido habitual). **No** son el stack con gas token custom del test `gas-token/auto.yml`.

## Levantar la devnet con gas nativo (auto)

```bash
cd "/ruta/al/repo/RESERVA X"
make chain-up-native-gas
make chain-status
make print-l2-rpc
make print-gas-token-l1
make print-l2-env
```

Exportá el RPC impreso en `RESERVEX_CDK_L2_RPC_URL` y desplegá contratos ReserveX con `contracts` como ya hacés sobre `reservexCdk`.

### Si falla “Funding accounts on L2” (Kurtosis)

En Apple Silicon o con Docker limitado el paso de funding del pack puede fallar por timeout. **Verificá igual** el RPC con `cast chain-id` / `cast block-number`. Si el chainId responde pero tu deployer no tiene saldo en L2, las transacciones fallan: necesitás **RXG** (gas nativo de la rollup) según el flujo del pack / bridge antes de `make contracts-deploy`.

### Fijar versión del pack Kurtosis

Si `main` rompe imágenes o rutas:

```bash
export RESERVEX_CDK_KURTOSIS_PKG=github.com/0xPolygon/kurtosis-cdk@<commit_o_tag>
make chain-up-native-gas
```

## Símbolo **RXG** en la wallet

El nodo no siempre anuncia el símbolo “RXG”; las wallets suelen mostrar lo que vos configurás al **añadir la red**. En la app ReserveX, `wagmi` ya usa **RXG** para la red CDK cuando definís `NEXT_PUBLIC_RESERVEX_CDK_*`.

Renombrar el token en el **contrato ERC20 en L1** (name/symbol) a “ReserveX Gas” / “RXG” es decisión de despliegue; el pack de prueba puede generar un token genérico.

## Opción: token RXG desplegado por vos en L1 (pre-deployed)

Si querés fijar el contrato L1 (nombre **ReserveX Gas** / **RXG**) antes del rollup:

1. Levantá (o usá) el L1 del devnet Kurtosis y exportá `RESERVEX_CDK_L1_RPC_URL` (+ `RESERVEX_CDK_L1_CHAIN_ID` si no es el default del archivo Hardhat).
2. En `contracts/`:

```bash
cp .env.example .env   # completar RPC L1 + DEPLOYER_PRIVATE_KEY
npm run deploy:rxg-l1-gas-token
```

3. Copiá la dirección impresa a [`chain/cdk/params-native-gas-predeployed.yml`](../chain/cdk/params-native-gas-predeployed.yml) en `gas_token_address`.
4. Arrancá Kurtosis con:

```bash
export RESERVEX_CDK_PARAMS_FILE=chain/cdk/params-native-gas-predeployed.yml
make chain-up
```

Contrato: [`contracts/contracts/RXGGasTokenL1.sol`](../contracts/contracts/RXGGasTokenL1.sol).

## Mint y bridge (L1 → L2)

Seguí la guía Agglayer “Create a native token” (comandos con `cast`, bridge UI, etc.), adaptando:

- nombre del enclave (`KURTOSIS_ENCLAVE`, default `reservex-cdk`)
- nombres de servicios que liste `kurtosis enclave inspect`

## Producción (fuera de este repo)

Para una L2 **propia** con RXG real necesitás, además del código:

- Despliegue CDK **gestionado o self-hosted** con gas token definido en la config del rollup.
- Política de emisión del ERC20 en L1 (sin mint público arbitrario).
- Bridge/Agglayer operativo, monitoreo, llaves de operador, multisig/timelock y auditoría (`RUNBOOK.md`).

## Resumen

- **Implementación en monorepo**: params + scripts + docs alineados al test **`gas-token/auto.yml`**, stack **cdk-erigon + cdk-validium**.
- **“L2 propia con RXG como gas” on-chain**: lo materializa el **rollup + L1 gas token**, no el frontend; este repo te deja **reproducirlo en local** con Kurtosis de la misma forma que el CI de Polygon.
- **Sanidad del repo** (sin Kurtosis corriendo): `make dev-e2e-check` desde la raíz del monorepo.
