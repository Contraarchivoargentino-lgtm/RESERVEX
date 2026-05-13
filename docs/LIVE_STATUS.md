# Live status

## Rutas

- **`/app/live-status`** — dentro de `AppShell`; mismo contenido que el board compartido.
- **`/chain/status`** — en `ChainAreaShell`; usa `LiveStatusBoard` con variante `embedded` bajo un encabezado de sección.

## Implementación

Componente: `apps/web/src/components/operational/live-status-board.tsx`.

Fuentes: `GET /api/chain-status`, `GET /api/deployment`, `GET /api/pool-health`. Sin datos de indexer para “último swap” u histórico: no se inventan series; la tabla de actividad queda vacía con mensaje explícito (ver dashboard).

## Propósito

Demostración única de que el stack RPC + deployment + salud de pools responde en el entorno actual.
