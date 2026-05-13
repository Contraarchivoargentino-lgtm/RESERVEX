# Monetización API — ReserveX

## Planes (producto)

| Plan | Audiencia | Nota |
|------|-----------|------|
| Free | Desarrollo / descubrimiento | Rate limit bajo; sin SLA |
| Pro | Integradores | Quote + build con API key |
| Enterprise | Institucional | Términos comerciales; métricas avanzadas roadmap |
| Market Maker | Operadores profesionales | Riesgo propio; posibles fees sobre volumen ejecutado (futuro) |

Detalle en código: `apps/web/src/lib/economics/api-monetization.ts`.

## Métricas

| Métrica | Estado típico en MVP |
|---------|----------------------|
| Requests | **lite** — demo o analytics básico |
| Quoted volume | **lite** |
| Built transactions | **lite** |
| Executed volume on-chain | **future** — requiere correlación con txs |
| API revenue ($) | **future** — billing (Stripe u otro) |

En UI (**Admin > Economía**, **Enterprise**) las etiquetas **real / lite / future** deben ser visibles.

## Fiat y KYC

Sin fiat real, sin KYC en el protocolo: la monetización es **infra + claves + acuerdos**, no custodia.

## Enlaces

- [ECONOMIC_POLICY.md](ECONOMIC_POLICY.md)
- Enterprise UI: `apps/web/src/components/enterprise-shell.tsx`
