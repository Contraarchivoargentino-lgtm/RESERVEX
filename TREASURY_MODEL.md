# Modelo de tesorería (MVP)

La política vigente y los buckets se documentan en **[docs/TREASURY_POLICY.md](docs/TREASURY_POLICY.md)**.

## TypeScript

- Agregación desde indexer: `apps/web/src/lib/treasury/index.ts` (`buildTreasuryReportFromIndexer`, `aggregateTreasuryDepositsFromIndexer`).
- Fees y plantillas: `apps/web/src/lib/economics/policy-fees.ts`.
- Snapshot admin/API: `apps/web/src/lib/economics/build-economics-snapshot.ts`.

## MVP / testnet

No hay retiros de producción documentados aquí; cualquier operación peligrosa debe quedar bloqueada fuera de testnets y detrás de controles explícitos. No usar montos en USD mock como si fueran on-chain.
