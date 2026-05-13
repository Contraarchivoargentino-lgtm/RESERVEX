# Seguridad — Indexer

## Datos y persistencia

- Snapshot JSON (`indexed-state.json`) se escribe de forma **atómica** (`tmp` + `rename`) con backup `.bak.*` y **reintentos** breves en errores transitorios.
- Si existe `DATABASE_URL`, el indexer también persiste en Postgres (cursor + snapshot); revisá `docs/INDEXER_CURSOR.sql`.

## RPC y chainId

- Al iniciar un ciclo se compara `deployment.chainId` con `eth_chainId` del RPC; discrepancia → **error explícito** (evita indexar red equivocada).

## Superficie de ataque

- El indexer es **read-mostly** salvo escritura local/DB: protegé el host, credenciales `DATABASE_URL` y paths de deployment (`RESERVEX_DEPLOYMENT_PATH`).
- No ejecutes el indexer con permisos elevados ni expongas carpetas `data/` públicamente.

## Comandos útiles

- `make indexer-start-localhost` / `indexer-start-cdk` según perfil; `RESERVEX_DEPLOYMENT_PROFILE` alineado con API/Web.
