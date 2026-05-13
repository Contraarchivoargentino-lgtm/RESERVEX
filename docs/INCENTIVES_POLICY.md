# Política de incentivos — ReserveX

## Objetivo

Atraer liquidez **temporalmente** donde el protocolo lo necesita, sin crear expectativa de subsidio permanente ni APY fijo.

## Modelo de campaña (off-chain MVP)

Campos mínimos (ver `LiquidityCampaign` en `apps/web/src/lib/economics/policy-incentives.ts`):

- `campaignBudget`, `maxReward`, `rewardToken`
- `startBlock`, `endBlock` (o fechas equivalentes off-chain)
- `targetPool`, `targetTVL`, `targetVolume` (**KPI obligatorio**)
- `sponsorAddress` / `sponsorFunded` para pools experimentales

## Reglas

1. **Sin KPI, sin campaña** (no se aprueba presupuesto sin volumen o TVL objetivo). La tarjeta **Incentivos** en Admin → Economía solo lista campañas que declaren KPI en datos de ejemplo o futuros indexer/DB.
2. **Sin incentivos infinitos**: toda campaña tiene fin; renovación = nueva aprobación.
3. **Sin volumen, sin quema de incentivos**: si en la ventana el volumen cae por debajo del mínimo definido, la campaña se **pausa** u **termina**.
4. **Pools experimentales**: el sponsor externo **financia** incentivos; la tesorería no subsidia por defecto.

## Estado

MVP: campañas de ejemplo en `sample-campaigns.json` y listado en **Admin > Economía**. Producción: persistencia en DB y flujo de aprobación (multisig / ops).

## Enlaces

- [POOL_PROFITABILITY.md](POOL_PROFITABILITY.md) — cómo el costo de incentivos entra en el profit del pool
- [ECONOMIC_POLICY.md](ECONOMIC_POLICY.md)
