# Guía de rendimiento — ReserveX Web

## Niveles de datos (A / B / C)

- **A · Críticos inmediatos:** estado wallet/red, chainId, mismatch deployment, shell de navegación, CTAs principales. Sin animaciones pesadas.
- **B · Importantes:** lista de pools, balances, cotización (tras debounce), treasury snapshot, riesgo, estado RPC vía API.
- **C · Pesados:** Recharts, tablas largas, histórico indexer, terminal multi-panel, bloques enterprise largos. **Lazy load**, skeleton, error boundary, refresh manual o intervalo explícito.

## Política de refresh (recomendada)

| Tipo | staleTime guía | refetchOnWindowFocus | Notas |
|------|----------------|----------------------|--------|
| Chain status API | 15s | no (global off) | Manual con `RefreshControl` |
| Pool health | 45s | no | Invalidar tras swap/liquidity |
| Deployment JSON | 60s | no | |
| Analytics snapshot | 45–60s | no | |
| Terminal auto | opcional 15s | no | Preferir manual o toggle |

Implementación técnica: ver `apps/web/src/lib/query/query-config.ts` y `query-keys.ts`.

## Lazy loading

- Gráficos: `next/dynamic` con `ssr: false`, fallback `ChartSkeleton`.
- Paneles terminal: solo el tab activo monta el subtree pesado.

## Convención de query keys

Usar factories en `query-keys.ts`, p. ej. `poolKeys.health()`, para invalidación quirúrgica:

```ts
queryClient.invalidateQueries({ queryKey: poolKeys.health() });
```

## Cómo medir

1. Chrome DevTools → Performance (grab al navegar `/app/dashboard` → `/app/swap`).
2. Lighthouse (local) en `/app/dashboard`.
3. `ANALYZE=1 npm run analyze` — bundle analyzer (dev, ver `next.config.mjs`).
4. Comparar tamaño de First Load JS en `next build` antes/después.

## Comandos de validación

```bash
cd apps/web
npm run typecheck
npm run lint
SKIP_PRODUCTION_ENV_CHECK=1 npm run build
```

Desde la raíz del monorepo: `make dev-e2e-check`.

## Swap — cotización

El monto que alimenta `getAmountsOut` debe ir **debounced** (300–500 ms). El input sigue siendo instantáneo.

## CSS / movimiento reducido

Respetar `prefers-reduced-motion` donde haya transiciones opcionales; reducir `backdrop-blur` agresivo en móvil si el perfil de dispositivo lo requiere.
