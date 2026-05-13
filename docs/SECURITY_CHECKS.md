# Controles estáticos y comandos de seguridad

## Contratos

| Comando | Descripción |
|---------|-------------|
| `cd contracts && npx hardhat compile && npx hardhat test` | Compilación + suite (incluye `*.security.test.ts`). |
| `npm run security:solhint` | Lint Solidity (`solhint`). |
| `npm run security:slither` | Slither si está instalado en PATH; omitido si falta. |
| `npm run security:all` | `compile` + `test` + solhint + slither. |
| `npm run validate:deployment` | Esquema JSON + opcional RPC `chainId`. |

## Repo / Makefile

| Target | Descripción |
|--------|-------------|
| `make validate-deployment` | Ejecuta `validate-deployment.ts`. |
| `make security-all` | Pipeline security en `contracts/`. |
| `make health-check` | Agrega validaciones + RPC opcional (`scripts/health-check.mjs`). |
| `make chain-security-check` | Verificación no destructiva Docker/Kurtosis/RPC (`chain/cdk/scripts/chain-security-check.sh`). |
| `make dev-e2e-check` | Chequeo amplio dev existente. |

## CI

- Workflow `.github/workflows/security.yml`: compile + test + solhint + slither (slither `continue-on-error` si toolchain incompleta).

## Buenas prácticas

- Ejecutar `security:all` antes de releases candidatas.
- Mantener `deployments/*.json` y ABIs generados alineados tras cada cambio de interfaz.
