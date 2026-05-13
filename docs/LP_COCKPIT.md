# LP Cockpit

Ruta principal: **`/app/lp-cockpit`** (componente `LpCockpitPanel` en `apps/web/src/components/lp/lp-cockpit-panel.tsx`).

- **On-chain:** `balanceOf(wallet)` en cada contrato **pool** del deployment activo.
- **API:** etiqueta de **salud** por pool vía `GET /api/pool-health`.
- **Fees / IL:** no calculados en esta vista si no hay datos indexados; se marcan como estimado/no disponible en otros paneles cuando corresponda.

**Portfolio** (`/app/portfolio`) reutiliza el panel LP sin tarjeta duplicada de wallet y mantiene una tabla de tokens **mock** solo como referencia de demo (con badge de fuente).

Desde el cockpit, los enlaces “Agregar / Retirar / Swap” llevan a los flujos existentes en la app. `?pool=` en agregar liquidez preselecciona el pool.
