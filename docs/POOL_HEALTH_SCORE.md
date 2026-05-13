# Pool health score

El score de salud de pools combina lecturas on-chain (reservas, riesgo, pausa, límites de swap), metadatos de deployment y, cuando existe, actividad del indexer (conteo de swaps por pool).

## Etiquetas

Las etiquetas (`Healthy`, `Strategic`, `Imbalanced`, `HighRisk`, etc.) son **diagnóstico operativo**, no recomendaciones de inversión. Ver implementación en `apps/web/src/lib/pool-health/`.

## API

`GET /api/pool-health` devuelve un arreglo por pool con `score`, `label`, `breakdown`, `fieldSources` y `generatedAt`. Sin RPC el informe degrada con errores explícitos en el cuerpo.

## Fuentes

Cada campo fuerte declara `DataSourceKind` (`onchain`, `indexer`, `estimated`, `documented`, etc.) para trazabilidad en UI.

Pantallas que consumen el score vía API: dashboard, lista/detalle de pools, LP Cockpit, terminal, live status y vistas admin/economía donde se liste salud por pool.
