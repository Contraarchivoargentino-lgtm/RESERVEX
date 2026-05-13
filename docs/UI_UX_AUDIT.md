# Auditoría integral UI/UX — ReserveX Web

Documento maestro de pantallas, audiencias, fuentes de datos y acciones. Convive con el inventario táctico en [`UI_ROUTE_AUDIT.md`](UI_ROUTE_AUDIT.md). **Convención de estado:** OK · incompleta · confusa · futura · duplicada (solo donde aplique).

**Leyenda de datos:** on-chain · indexer · API · static · estimated · mock (solo demo etiquetado) · future · unavailable.

| Ruta / pantalla | Propósito | Usuario objetivo | Estado actual | Datos usados | Botones / acciones | Problemas detectados | Fix aplicado / notas | Pendiente |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| `/` | Portada pública | retail | OK | static | Ir a app / docs | — | — | Alineación visual con shell institucional opcional |
| `/app/dashboard` | Tablero operativo | retail, LP, operator | incompleta → OK | on-chain/API/indexer/static | Swap, pools, CTAs | Faltaba panel de sistema global | `SystemHealthPanel` + tarjetas accionables extendidas | Actividad rica cuando indexer exponga feed |
| `/app/swap` | Swap AMM | retail, LP | OK | on-chain, estimated | Swap, mint demo | Fases UX mejorable rechazo wallet | Mensajes explícitos rechazo/revert | Quote fino sin mock |
| `/app/pools` | Lista mercados | retail, LP, MM | OK | on-chain, indexer (salud) | Ver, swap, liquidez | Columnas volumen APR si no hay indexer | Badges fuente + tooltips | Volumen 24h real vía indexer |
| `/app/pools/[id]` | Detalle pool | LP, arbitrageur, operator | OK | on-chain, API salud | Enlaces explorer, Liq | — | Dirección `0x…` normaliza a id | Charts históricos solo con datos reales |
| `/app/liquidity` | Hub liquidez | LP | incompleta | static/API | Add / Remove | No existía hub | Página hub nueva | — |
| `/app/liquidity/add` | Agregar LP | LP | incompleta | on-chain | Depositar | Receipt approve sin validar | Hook exige `receipt.status === success` | Resumen riesgo ampliado |
| `/app/liquidity/remove` | Retirar LP | LP | incompleta | on-chain | Retirar | Igual que add | Receipt validado | — |
| `/app/lp-cockpit` | Cockpit LP | LP | incompleta (redirect) | on-chain | Add/remove/view | Redirigía a portfolio | Página dedicada + panel compartido | Fees estimados solo con datos |
| `/app/portfolio` | Posiciones resumidas | LP | OK | on-chain | Enlaces cockpit | Solapamiento con cockpit | Enlace explícito a LP Cockpit | — |
| `/app/arbitrage` | Convergencia / arb | arbitrageur, operator | OK | API/indexer | Build / ver oportunidades | Copy “no promesa ganancia” | Reforzar framing estabilidad | Ejecución solo si backend listo |
| `/app/treasury` | Balances tesorería | operator, admin | OK | on-chain/API | Explorar | — | Badges fuente | Histórico treasury |
| `/app/risk` | Ruta riesgo app | LP, operator | OK | on-chain/API | Navegación | — | Tablas + badges | Circuit breaker UI completo |
| `/app/analytics` | Analytics | operator | OK | API | Refresh | Depende indexer | Empty honesto | Series reales |
| `/app/chain` | Ops cadena | operator | confusa | — | — | Duplicaba rutas | Redirect a `/chain/dashboard` | — |
| `/chain/dashboard` | Dashboard infra | operator | OK (nuevo) | API, on-chain | Refresh, add network | — | Shell Chain + dashboard completo | — |
| `/chain/status` | Estado vivo | operator | OK | API | Enlaces | Duplicación live-status | `LiveStatusBoard` compartido | — |
| `/chain/rpc` … `/chain/runbook` | Subsecciones | operator | OK | API/static | Copiar, docs | No existían | Páginas foco | Contenido runbook ampliado |
| `/app/terminal` | Terminal densa | operator, MM | incompleta | API | Links | Poco denso | Layout multipanel | Señales MM reales |
| `/app/live-status` | Demo “vivo” | operator, retail | OK | API | Refresh | — | Alineado con `/chain/status` | Last swap desde indexer |
| `/app/settings` | Config UI | retail | incompleta | static | Toggles | Sin panel sistema | `SystemHealthPanel` | — |
| `/app/docs` | Docs en app | retail | duplicada | — | — | vs `/docs` | Redirect a `/docs` | — |
| `/docs` … | Documentación | todos | incompleta | static | Links | No existía árbol | Rutas `/docs/*` | Render MD inline opcional |
| `/app/mapa` | Mapa rutas | todos | OK | static | Navegar | — | Actualizar enlaces chain | — |
| `/app/history` | Historial | retail | OK | indexer/API | Ver | Vacío sin indexer | Empty state | — |
| `/app/risk-warnings` | Avisos | retail | OK | static-doc | Leer | — | — | — |
| `/enterprise` | API empresa | enterprise | OK | static/API | Entrar panel | — | Badges lite | — |
| `/enterprise/dashboard` | Panel API | enterprise | incompleta | API/static | Copiar ejemplos | Stubs | Badges endpoint | — |
| `/enterprise/docs` | OpenAPI / guía | enterprise | OK | documented | Copy cURL | — | — | Rate limits UI |
| `/enterprise/keys` | Claves | enterprise | OK | API | Crear (si hay DB) | Ruta `/api-keys` pedida | Redirect `/enterprise/api-keys` | — |
| `/enterprise/webhooks` | Webhooks | enterprise | futura | mock | — | Mock explícito | Copy “lite” | Producto real |
| `/enterprise/market-maker` | Consola MM | MM | incompleta | API | Links pools/arb | — | Secciones + fuente | Ejecución API |
| `/enterprise/reports` | Informes | enterprise | no existía | unavailable | — | — | Página “snapshot/future” | Pipeline reportes |
| `/enterprise/status` | Estado API | enterprise | no existía | API | Health | — | Nueva página | SLA |
| `/admin` · `/admin/dashboard` | Panel admin | admin | OK | mixed | Navegación | Métricas pueden ser mock | Badge fuente en cards | On-chain real para TVL |
| `/admin/economics` … | Submódulos admin | admin | OK | API/on-chain | Forms reales | No simular éxito | Confirm + receipt | — |
| `/admin/login` | Auth | admin | OK | API | Login | — | — | — |
| API route handlers | Backend Next | — | — | — | — | No es pantalla | Ver [`UI_DATA_SOURCES.md`](UI_DATA_SOURCES.md) | — |

## Criterio de CTA (recordatorio)

Todo control interactivo debe: **A** navegar a ruta real, **B** ejecutar mutación con receipt válido, **C** abrir modal real, **D** copiar dato, **E** ir deshabilitado con tooltip, **F** mostrarse como futuro / no disponible.

## Próxima revisión

Tras cada cambio de rutas en `next.config.mjs` o `src/app`, actualizar la tabla “Fix / Pendiente” y [`RESERVEX_MASTER_CHECKLIST.md`](RESERVEX_MASTER_CHECKLIST.md).
