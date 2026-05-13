# Auditoría de rutas y UI operativa (ReserveX web)

Documento vivo: pantallas prioritarias, fuentes de datos y estado de CTAs. Convención de **Estado**: OK (acción real o enlace válido), WARN (parcial / requiere indexer o env), TODO (stub documentado), N/A.

## Tabla prioritaria

| Pantalla | Elemento | Tipo | Ruta | Acción esperada | Estado | Archivo principal | Fix / notas |
|----------|----------|------|------|-----------------|--------|-------------------|-------------|
| App nav | Dashboard | Link | `/app/dashboard` | Tablero | OK | `src/components/app-shell.tsx` | Métricas con badges de fuente |
| App nav | Swap | Link | `/app/swap` | Cotizar / swap | OK | `app/app/swap/page.tsx` | Badge on-chain en quote |
| App nav | Pools | Link | `/app/pools` | Tabla pools | OK | `app/app/pools/page.tsx` | Skeleton compartido; badge fuente |
| App nav | Chain | Link | `/app/chain` | RPC + bytecode | OK | `app/app/chain/page.tsx` | Ajuste `/api/deployment`; tabla bytecode |
| App nav | Treasury | Link | `/app/treasury` | Balances + pie | OK | `app/app/treasury/page.tsx` | Sin USD mock; Recharts solo on-chain |
| App | Pool detalle | Link | `/app/pools/[id]` o address `0x…` | Detalle + reserves | OK | `app/app/pools/[id]/page.tsx` | Redirect address → id canónico |
| Admin nav | API keys | Link | `/admin/api` | Gestión | OK | `admin-shell.tsx` | Redirect `/admin/api-keys` → aquí |
| Admin | Chain ops | Link | `/admin/chain` | Enlace a panel real | OK | `app/admin/chain/page.tsx` | Sin panel mock |
| Enterprise | Panel API | Page | `/enterprise/dashboard` | Stubs explícitos | WARN | `app/enterprise/dashboard/page.tsx` | Badges `future` en mock |
| Enterprise | Claves | Page | `/enterprise/keys` | Lista real si hay DB | OK | `app/enterprise/keys/page.tsx` | Link admin gestionar |

## Redirects (`next.config.mjs`)

| Origen | Destino |
|--------|---------|
| `/admin/api-keys` | `/admin/api` |
| `/chain`, `/chain/*` | `/app/chain` |
| `/docs/api` | `/enterprise/docs` |
| `/dashboard` | `/app/dashboard` |

## Fuentes de datos (capa)

- Módulos: `src/lib/data-source/*` — tipos `onchain | indexer | api | static-doc | unavailable | future`, helpers de salud y mensajes UX.
- Componente: `src/components/data-source-badge.tsx`.

## Gráficos (Recharts)

- **Dashboard**: barras de reserva token0 por pool solo si `source === "contract"`.
- **Treasury**: pie de balances en átomos solo si `canUseContracts` y hay saldos &gt; 0.
- **No** series temporales inventadas: actividad reciente vía `activityFeed` en `/api/analytics` (hoy vacío, fuente declarada).

## Pendientes conscientes

- Feed de actividad e histórico de swaps cuando el indexer exponga datos agregados.
- Impacto de precio fino en swap cuando no hay `mockQuote`.
- Multicall masivo para muchos pools en una sola ronda RPC.
