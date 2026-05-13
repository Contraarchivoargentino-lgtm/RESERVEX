# Política de tesorería — ReserveX

## Buckets on-chain (`ReserveXTreasury`)

| `TreasuryFund` (enum) | Rol |
|----------------------|-----|
| Treasury | Ingresos operativos generales del protocolo |
| RiskFund | Reservas para stress, incidentes y parámetros de riesgo |
| GrowthFund | Crecimiento / partnerships / R&D |
| GovernanceFund | Decisiones futuras de gobernanza o **aliasing** hacia “Operations” off-chain hasta que exista proceso formal |

**Operations** (gasto corriente: infra, legal, soporte) puede modelarse como:

- gasto **off-chain** con trazabilidad administrativa, o
- uso disciplinado de `GovernanceFund` / retiros multisig documentados.

No se promete rendimiento sobre estos buckets. Transparencia de lecturas: [TREASURY_TRANSPARENCY.md](TREASURY_TRANSPARENCY.md). LP poseída por la tesorería (cuando el ABI lo permite): [TREASURY_OWNED_LIQUIDITY.md](TREASURY_OWNED_LIQUIDITY.md).

## Flujo de ingresos (swap)

Los pools aplican fees según `ReserveXFeeManager.PoolFees`: el fee total sobre el volumen se reparte en **LP + treasury + risk + growth** (en bps que suman `totalBps`). Los tokens que el protocolo recibe en cada bucket se reflejan en `fundBalances` al **acreditar** vía `receiveFee`.

## Flujo de ingresos (arbitraje)

Hoy, la porción protocolo del profit de arbitraje va **íntegramente** a **GrowthFund** según `arbitrageProfitShareBps`. Ver [ARBITRAGE_REVENUE.md](ARBITRAGE_REVENUE.md) para política objetivo multi-bucket.

## Crecimiento “real”

- El **crecimiento sostenible** es: volumen que genera fees, arbitraje rentable on-chain, y más adelante API/listados — **no** incentivos sin KPI.
- **Riesgo**: el fondo de riesgo no es “ganancia asegurada”; es colchón operativo.

## UI

- `Admin > Tesorería`: agregados por token/fund desde indexer (átomos).
- `Admin > Economía`: vista consolidada y modelo de rentabilidad por pool.

## Ver también

- [ECONOMIC_POLICY.md](ECONOMIC_POLICY.md)
- [TREASURY_MODEL.md](../TREASURY_MODEL.md) (vista histórica; esta política prevalece)
