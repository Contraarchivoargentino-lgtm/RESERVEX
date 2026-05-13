# API (MVP mock)

Base: `http://localhost:3010` (puerto por defecto; evita chocar con otros `next dev` en :3000). Podés usar `PORT=xxxx npm run dev` en `web/`.

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/quote?fromToken=mUSDC&toToken=mUSDT&amount=10000&slippageBps=20` | Cotización + `txData` placeholder. |
| GET | `/api/routes?fromToken=&toToken=` | Rutas multi-hop simples. |
| GET | `/api/pools` | Pools mock. |
| GET | `/api/liquidity` | Posiciones placeholder. |
| GET | `/api/arbitrage/opportunities` | Scan interno mock. |
| POST | `/api/build-swap` | Body JSON similar al quote. |
| POST | `/api/build-arbitrage` | Body: `poolBuy`, `poolSell`. |
| GET | `/api/treasury` | Balances mock. |
| GET | `/api/risk` | Tokens/pools riesgo. |

Header opcional `x-api-key` incrementa contador mock (`api-keys.ts`).

No custodia: solo devuelve datos / calldata para firmar off-app.
