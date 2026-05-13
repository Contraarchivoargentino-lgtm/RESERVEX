# Indexer ReserveX

Indexación **local** de eventos y estado de pools vía RPC. Persiste un snapshot JSON consumido por Next (`/api/*`) y por la API Express opcional.

## Variables importantes

| Variable | Uso |
|----------|-----|
| `INDEXER_RPC_URL` | RPC L2 (Hardhat `8545` o Kurtosis `print-l2-rpc`) |
| `RESERVEX_DEPLOYMENT_PATH` | Ruta absoluta o relativa al repo a `deployments/localhost.json` / `reservexCdk.json` |
| `INDEXER_LOOP` | `1` = re-ejecución continua tras cada corrida |
| `INDEXER_FULL_RESCAN` | `1` = recomputar ventana de eventos |
| `RESERVEX_CDK_CHAIN_ID` / `RESERVEX_CHAIN_ID` | Opcional, alineado al deployment y al RPC |

## Comandos

```bash
cd apps/indexer
npm install
# Hardhat local (perfil localhost + RPC por defecto 8545)
npm run indexer:start:localhost
# o explícito:
RESERVEX_DEPLOYMENT_PROFILE=localhost INDEXER_RPC_URL=http://127.0.0.1:8545 npm run index:local
# CDK (definí INDEXER_RPC_URL al L2 real)
npm run indexer:start:cdk
# Estado del último snapshot en disco:
npm run indexer:status
```

Con `RESERVEX_DEPLOYMENT_PATH` (prioridad sobre perfil): ruta al `deployments/*.json`, absoluta o relativa al repo.

Loop:

```bash
INDEXER_LOOP=1 RESERVEX_DEPLOYMENT_PATH=../../deployments/localhost.json INDEXER_RPC_URL=http://127.0.0.1:8545 npm run start:loop
```

Borrar solo el snapshot en disco (reindex desde el principio según cursor interno):

```bash
npm run index:reset
```

## Salida

- `data/indexed-state.json` — último estado; **no commitear** si contiene datos de tu máquina (está en `.gitignore` si aplica).

## PostgreSQL (opcional)

Si definís `DATABASE_URL`, el indexer puede leer snapshots desde la tabla documentada en `docs/INDEXER_SCHEMA.sql` (modo avanzado).

## Esquema SQL y métricas

Ver `docs/INDEXER_SCHEMA.sql` y `docs/CHAIN_RUNBOOK.md`.
