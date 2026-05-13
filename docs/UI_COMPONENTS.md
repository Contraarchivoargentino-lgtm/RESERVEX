# Componentes UI ReserveX

Catálogo de primitivas reutilizables en `apps/web`. Objetivo: consistencia institucional y trazabilidad de fuentes de datos.

## Layout y navegación

| Componente | Ruta | Uso |
| --- | --- | --- |
| `AppShell` | `src/components/app-shell.tsx` | Sidebar app usuario, header, breadcrumbs, pie opcional. |
| `AdminShell` | `src/components/admin-shell.tsx` | Navegación consola admin. |
| `EnterpriseShell` | `src/components/enterprise-shell.tsx` | Navegación área empresa. |
| `ChainAreaShell` | `src/components/chain/chain-area-shell.tsx` | Sidebar sección `/chain/*` (operador). |
| `Breadcrumbs` | `src/components/breadcrumbs.tsx` | Migas bajo `/app/*`. |

## Encabezados

| Componente | Ruta |
| --- | --- |
| `PageHeader` | `src/components/page-header.tsx` |

## Estado del sistema

| Componente | Ruta | Notas |
| --- | --- | --- |
| `SystemStatusBar` | `src/components/operational/system-status-bar.tsx` | Franja compacta: wallet, chainId, RPC API, bloque. |
| `SystemHealthPanel` | `src/components/operational/system-health-panel.tsx` | Panel compuesto (barra + red/deployment + nota indexer). |
| `NetworkDeploymentStatus` | mismo archivo | Card deployment `/api/deployment` + heurística cliente. |
| `LiveStatusBoard` | `src/components/operational/live-status-board.tsx` | Demo “vivo”: chain + deployment + pool-health. |

## Datos y operación

| Componente | Ruta |
| --- | --- |
| `DataSourceBadge` | `src/components/data-source-badge.tsx` |
| `LastUpdatedLabel` | `src/components/operational/last-updated-label.tsx` |
| `StaleDataWarning` | `src/components/operational/stale-data-warning.tsx` |
| `MetricCard` | `src/components/operational/metric-card.tsx` |
| `EmptyState` / `ErrorState` | `src/components/operational/*` |
| `CopyValueButton` | `src/components/operational/copy-value-button.tsx` |
| `ExplorerLink` | `src/components/operational/explorer-link.tsx` |
| `RefreshControl` | `src/components/operational/refresh-control.tsx` |
| `TransactionRiskSummary` | `src/components/transaction-risk-summary.tsx` |
| `NetworkMismatchWarning` | `src/components/network-mismatch-warning.tsx` |
| `DeploymentMismatchWarning` | `src/components/deployment-mismatch-warning.tsx` |

## Dominio

| Componente | Ruta |
| --- | --- |
| `ChainOpsFullDashboard` | `src/components/chain/chain-ops-full-dashboard.tsx` |
| `LpCockpitPanel` | `src/components/lp/lp-cockpit-panel.tsx` |
| `ChainContractsTable` | `src/components/chain-contracts-table.tsx` |

## Convención

- Toda métrica que pueda confundirse con “verdad absoluta” debe llevar `DataSourceBadge` o tooltip de procedencia.
- Mutaciones: mostrar éxito solo con `receipt.status === "success"` (patrón en hooks swap/liquidity).

Ver también [`UI_DATA_SOURCES.md`](UI_DATA_SOURCES.md) y [`UI_UX_AUDIT.md`](UI_UX_AUDIT.md).
