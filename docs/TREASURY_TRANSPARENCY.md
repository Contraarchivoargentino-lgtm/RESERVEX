# Tesorería — transparencia

## Principios

- Cifras en **átomos** o unidades on-chain; sin USD inventados en vistas institucionales.
- **Snapshot**: balances vía `balanceOfFund` en `ReserveXTreasury`; flujos vía eventos indexados cuando el indexer está activo.
- **Liquidez LP protocolaria**: si el pool es token LP ERC-20, `balanceOf(treasury)` en el contrato pool (ver `TREASURY_OWNED_LIQUIDITY.md`).

## Superficies

- App: `/app/treasury`, `/admin/treasury`
- API: `GET /api/treasury` (indexer o error 503 sin mocks)
