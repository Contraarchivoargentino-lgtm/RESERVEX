# ReserveX terminal

## Ruta

- **`/app/terminal`** — vista densa para operadores: `SystemStatusBar`, métricas RPC/deployment, tabla de pool-health y enlaces a live status, chain ops y consola market maker.

## Filosofía

No sustituye al tablero retail (`/app/dashboard`). Compone lecturas existentes (`/api/chain-status`, `/api/deployment`, `/api/pool-health`, hooks de pools) con tipografía compacta estilo terminal.

## Relación con Chain

El detalle de bytecode, tokens y tablas largas sigue en **`/chain/dashboard`** y subrutas `/chain/*`.
