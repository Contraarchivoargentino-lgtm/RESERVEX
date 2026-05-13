# Auditoría de rendimiento — ReserveX Web (`apps/web`)

Documento vivo. Severidad: **critical** · **high** · **medium** · **low**.

| Ruta | Problema | Severidad | Causa probable | Fix aplicado | Resultado esperado |
|------|-----------|-----------|----------------|--------------|-------------------|
| `/app/dashboard` | TTI percibido alto al montar varias islas cliente | high | Recharts + varios `useQuery` + `SystemHealthPanel` fetch | `dynamic()` de `DashboardOperationalPanels` + chart lazy interno + defaults QueryClient | Shell útil antes del chart |
| `/app/swap` | Quote RPC en cada tecla | critical | `useReadContract` ligado al input sin debounce | `useDebouncedValue` 400ms + banner stale + invalidación `poolKeys`/`analyticsKeys`/`poolsApiKeys` post-swap | Escritura fluida, menos RPC |
| `/app/pools` | Lista + `pool-health` + `useReserveXPools` | medium | Múltiples suscripciones; refocus refetch | `poolKeys.health()`, `fetchWithTimeout`, bootstrap API cacheado en hook, paginación 15 filas | Menos trabajo al cambiar foco |
| `/app/pools/[id]` | Charts + deck cliente | medium | Recharts estático + queries | `dynamic` `PoolReserveChart` + `SectionErrorBoundary` + `poolKeys.health()` | Detalle usable antes del gráfico |
| `/app/liquidity` | N/A hub | low | — | — | — |
| `/app/lp-cockpit` | `useReadContracts` + health query | medium | Mismo patrón que pools | Cache compartido pool-health | Coherente con lista pools |
| `/app/arbitrage` | Fetches + tablas | medium | Queries dispersas | Keys + defaults | Menos refetch duplicado |
| `/app/treasury` | Pie Recharts | high | Import estático Recharts | `dynamic` `TreasuryDistributionChart` + `SectionErrorBoundary` + pie sin animación | Menor JS inicial en ruta |
| `/app/risk` | Doble `useQuery` | medium | risk + health | `riskKeys.snapshot()` + `poolKeys.health()` + refresh unificado | OK |
| `/app/analytics` | Por auditar | low | — | Revisar en pasada | — |
| `/app/terminal` | Todo montado junto | high | Varios paneles + 3 queries | Tabs Overview/Pools; `useReserveXPools` solo en tab Pools; auto-refresh opcional respeta `document.hidden` | Solo panel visible monta lista pesada |
| `/app/live-status` | Varias queries al montar | medium | live-status-board | `chainKeys`/`deploymentKeys`/`poolKeys` + `fetchWithTimeout` + toggle auto-refresh | Misma UX, menos refetch |
| `/admin/economics` | Server OK; hijos client | low | Forms | Lazy secciones si crece | — |
| `/admin/treasury` | Client + lecturas | medium | Reutilizar query keys si hay fetch | Alinear | — |
| `/admin/risk` | Doble query | medium | Unificación keys | `riskKeys.snapshotAdmin()` + `poolKeys.health()` | — |
| `/enterprise/market-maker` | Query + tabla | medium | Paginación si crece | Paginación tabla stress + `poolKeys.health()` | — |
| `/chain/status` | LiveStatusBoard | medium | Mismas queries | Keys centralizadas | — |
| `/chain/dashboard` | ChainOps full + fetch | medium | `useChainOpsSnapshot` | Manual refresh ya existe; evitar doble mount | — |
| **Global** | Refetch al foco ventana | high | QueryClient sin defaults | `refetchOnWindowFocus: false` en defaults | Menos tormentas RPC/API |
| **Global** | Backdrop blur en shells | low (mobile) | GPU | Blur solo `lg` + fondo más opaco en móvil + `motion-reduce:backdrop-blur-none` | Mejor scroll |
| **Global** | Tamaño bundle | medium | — | `ANALYZE=1 npm run analyze` (`@next/bundle-analyzer`) | Visibilidad de chunks |

## Rutas explícitamente fuera de alcance inmediato

- `/app/analytics` si es placeholder: marcar low hasta tener tráfico real.

## Seguimiento

Tras implementar fixes, actualizar columna «Fix aplicado» con enlace a commit o archivo.
