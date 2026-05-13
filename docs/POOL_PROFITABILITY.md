# Rentabilidad por pool — ReserveX

## Definiciones (modelo)

\[
\text{poolRevenue} \approx \text{swapFeesProtocolo} + \text{arbitrajeAtribuible} + \text{apiAtribuible} + \text{incentivosPatrocinioPassthrough}
\]

En el **MVP indexado**, usamos como proxy de ingreso protocolo la **suma de `treasuryEvents` cuyo `payer` es la dirección del pool** (tokens acreditados a buckets).

\[
\text{poolCost} = \text{lpIncentivos} + \text{riskBudget} + \text{maintenanceCost}
\]

- `lpIncentivos`: presupuesto de campañas activas que apuntan al pool (`maxReward` agregado en el modelo).
- `riskBudget`: fracción ilustrativa del costo de riesgo atribuido (policy).
- `maintenanceCost`: placeholder operativo (0 si no hay dato).

\[
\text{poolProfit} = \text{poolRevenue} - \text{poolCost}
\]

## Métricas

- **Revenue / TVL**: `revenuePerTvlBps` en el código (aproximación; TVL = suma cruda de reserves — decimales mezclados).
- **Volumen / liquidez**: `volumePerTvlBps` usando suma de `amountIn` en swaps del pool.
- **Fees / incentivos**: fee efectivo del pool (`feeTotalBps` desde indexer) vs presupuesto de incentivos.

## Estados de salud (`poolHealth`)

| Estado | Significado (heurística) |
|--------|---------------------------|
| `profitable` | Profit modelo > 0 y volumen > 0 |
| `strategic` | Default / marcado protocolo |
| `underused` | Volumen bajo vs TVL |
| `should_reduce_incentives` | Hay incentivos activos pero volumen 0 |
| `should_pause_or_deprecate` | TVL 0 o experimental con profit negativo fuerte |

**No** son señales de inversión; son **consola operativa**.

## Código

- `apps/web/src/lib/economics/pool-profitability.ts`
- Admin: `/admin/economics`

## Limitaciones

- Sin oracle de precios: **sin USD**.
- Atribución de API y arbitraje por pool es **future** o manual.
- TVL aproximado puede sesgar categorías.
