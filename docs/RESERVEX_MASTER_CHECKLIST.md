# ReserveX — Master Checklist

Documento maestro de **checks técnicos, operativos, económicos y de producto**. Sirve como índice de estado **real vs lite vs futuro** y como backlog priorizado. **No sustituye** `docs/SECURITY_AUDIT.md` ni una auditoría externa.

**Tesis de producto actual (externa):** ReserveX es **infraestructura no custodial** para stable liquidity, swaps, arbitraje acotado y treasury on-chain — más API y operación reproducible.

**Visión interna (no copy de usuario final):** evolución hacia infraestructura de liquidez y reservas on-chain; **no** vender hoy “banco central cripto” al usuario retail.

---

## Diagnóstico general

El monorepo es una **base seria** para DeFi no custodial: contratos cohesivos (factory, pool v2-style, router, fee/risk/treasury, ejecutor de arbitraje), dual deployment (localhost/CDK), capa web + BFF Next, API Express complementaria, indexer JSON, SDK sin firmas, Makefile y scripts de sanidad/seguridad. El riesgo principal **no es falta de código**, sino **dispersión narrativa**, **dependencia operativa de CDK**, y **brecha entre demo institucional (enterprise docs) y producto core cerrado** (swap/liquidez/treasury/riesgo bien entendidos antes de ampliar superficie).

---

## Mapa de aciertos (validados frente al repo)

| # | Acieto | Nota breve |
|---|--------|--------------|
| 1 | No custodial | Usuario firma; sin cuentas con saldo interno en el protocolo. |
| 2 | Wallet-to-contract | Interacción vía contratos; sin backend firmando tx de usuarios (principio; mantener). |
| 3 | Sin “balances internos” de producto | No hay ledger off-chain de fondos del usuario como sustituto on-chain. |
| 4 | Hardhat + CDK devnet | Dos vías reproducibles documentadas. |
| 5 | Polygon CDK / Kurtosis | Scripts y docs (`docs/CDK_DEPLOYMENT.md`, `CHAIN_RUNBOOK`). |
| 6 | Perfil native-gas RXG | `params-native-gas.yml`, `RXGGasTokenL1`, docs RXG. |
| 7 | Deployments por red | `deployments/*.json` separados. |
| 8 | Generated TS | `apps/web/src/generated/*` + sync desde JSON. |
| 9 | Perfil/PATH | `RESERVEX_DEPLOYMENT_PROFILE` / `RESERVEX_DEPLOYMENT_PATH`. |
| 10 | FeeManager | Fees por clase; suma validada on-chain. |
| 11 | Treasury multi-bucket | Varios `TreasuryFund`; docs `TREASURY_POLICY.md`. |
| 12 | RiskManager | Allowlist, pausa, categorías, límites. |
| 13 | ArbitrageExecutor | Rutas acotadas; endurecimiento en multi-hop vs risk (ver security docs). |
| 14 | Admin economics | `/admin/economics`, `GET /api/economics/snapshot`, lib `apps/web/src/lib/economics/*`. |
| 15 | Security docs | `SECURITY_NOTES.md`, `docs/SECURITY_AUDIT.md`, matrices y políticas. |
| 16 | Access control matrix | `docs/ACCESS_CONTROL_MATRIX.md`. |
| 17 | Incident response | `docs/INCIDENT_RESPONSE.md`. |
| 18 | Health / validate | `make health-check`, `make validate-deployment`, `make chain-security-check`. |
| 19 | CI security | `.github/workflows/security.yml`. |
| 20 | API Express | Puerto 4000; subset documentado en `GET /meta`. |
| 21 | Next API routes | Quote, build-swap, deployment, treasury, etc. |
| 22 | Indexer | Snapshot JSON; perfiles localhost/cdk. |
| 23 | SDK sin signing | `packages/sdk` helpers de validación; sin private keys. |
| 24 | Makefile operativo | Deploy, indexer, dev-e2e-check, security-all, etc. |
| 25 | UI/UX operativa | Sidebar por bloques; `/chain/*`; `/docs`; LP Cockpit; paneles de estado; `docs/UI_UX_AUDIT.md`. |

---

## Mapa de falencias por área (clasificación)

Leyenda de severidad sugerida para el **gap** (no del check individual): **critical / high / medium / low / info**.

### A) Producto

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| Ventaja competitiva poco explícita vs “otro DEX v2” | medium | product |
| Narrativas múltiples (chain, enterprise, arb, treasury) sin jerarquía en UX | medium | product |
| Enterprise muy documentado vs funcionalidad acotada | medium | product |
| Arbitraje percibido como demo vs herramienta competitiva | low | product |
| “Chain antes que liquidez” como riesgo de historia | info | product |

### B) Liquidez

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| Bootstrapping LP/MM sin playbook único | high | economics |
| Sin MM program “real” on-product | high | product |
| Sin campaign manager operativo (incentivos) | medium | economics |
| Treasury-owned liquidity / sponsors externos poco definidos | medium | economics |

### C) AMM / Pools

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| Curva v2 subóptima para stables en casos extremos | medium | contracts |
| Sin StableSwap-style pool | low | contracts |
| Dynamic fees / rebates no en núcleo | low | contracts |
| Fuzz / invariant tests profundos limitados | high | security |

### D) Arbitraje

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| Oportunidades mayormente internas / sin scan externo live | medium | product |
| Sin MEV/private flow | info | product |
| Profit attribution / reporting pro aún delgado | medium | api |
| MM API insuficiente para integradores serios | medium | api |

### E) Treasury

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| “Proof of treasury” institucional aún mejorable en UI | medium | frontend |
| Runway, revenue por producto/pool, vs incentivos — visto parcialmente en economics admin | medium | economics |

### F) API / Enterprise

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| “Versión vendible” y pricing operativo difusos | medium | product |
| Auth sólida si API pasa a producción real | high | security |
| Versioning de API y SLA docs | medium | docs |
| Panel MM más funcional que mock/demo | medium | frontend |

### G) Operación

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| CDK + native-gas frágiles (funding, ARM, tiempos) | high | ops |
| chainId / service names / RPC cambian — riesgo stale | high | ops |
| Desincronización deployments ↔ generated ↔ indexer | high | ops |

### H) Seguridad

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| Superficie amplia (web + dos APIs + indexer + chain) | medium | security |
| Auditoría externa pendiente para testnet pública seria | critical | security |
| Bug bounty / timelock / multisig antes de público | high | security |
| Invariant/fuzz suite a expandir | high | security |

### I) UX

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| Muchas superficies sin “modo simple” | medium | frontend |
| Demo 5 minutos no unificada en un solo script/copy | low | docs |
| Estado real/lite/stub poco visible en todas las pantallas | medium | frontend |

### J) Docs

| Gap | Severidad | Categoría |
|-----|-----------|-----------|
| Riesgo de contradicción entre muchos MD | medium | docs |
| Falta índice maestro único de “qué está vivo hoy” | low | docs |

**Este archivo mitiga J** actuando como checklist maestro; enlazarlo desde README/ROADMAP.

---

# ReserveX Master Checklist

Convención: los checks **prioritarios** incluyen **Severidad**, **Categoría** y **Criterio de aceptación**. Checks rutinarios pueden ir solo con `- [ ]`.

---

## 1. Estado del núcleo

- [ ] **Definición escrita del “núcleo cerrado”** (swap, pools, liquidez, treasury, risk, fees, deploy dual) aprobada por el equipo  
  - **Severidad:** medium  
  - **Categoría:** product, docs  
  - **Criterio de aceptación:** documento breve (este repo o Notion enlazado) lista features **in** y **out** hasta nueva fase; referenciado desde README y ROADMAP.

- [ ] Ninguna pantalla promete custodia, APY fijo, o “banco central” al usuario final  
  - **Severidad:** high  
  - **Categoría:** product, frontend  
  - **Criterio de aceptación:** revisión de copy en web/admin/enterprise; issues cerrados o lista explícita de strings a corregir.

- [ ] **Tesis pública** alineada: infraestructura no custodial (no governance token, no RXD, no crédito ahora)  
  - **Severidad:** info  
  - **Categoría:** product, docs  
  - **Criterio:** README + `docs/ECONOMIC_POLICY.md` coherentes.

- [ ] `docs/PROYECTO_COMPLETO_PARA_GPT.md` y este checklist enlazados mutuamente  
  - **Severidad:** low  
  - **Categoría:** docs  
  - **Criterio:** sección “Documentación” en README con enlaces.

---

## 2. Local Hardhat E2E

- [ ] **Demo local reproducible** (nodo → deploy → web → swap + una acción de liquidez) documentada en un solo flujo  
  - **Severidad:** high  
  - **Categoría:** ops, docs  
  - **Criterio de aceptación:** guía en README o `docs/` con comandos exactos; tiempo objetivo **menos de 15 minutos** en máquina limpia con Node 20.

- [ ] `npm run deploy:local` (o `make contracts-deploy-local`) genera `deployments/localhost.json` + `sync-web-deployments` coherente  
  - **Severidad:** critical  
  - **Categoría:** ops, contracts  
  - **Criterio:** `make validate-deployment` contra localhost cuando RPC activo; direcciones no cero.

- [ ] Wallet en chainId **31337** + web con `RESERVEX_DEPLOYMENT_PROFILE=localhost` sin mismatch  
  - **Severidad:** high  
  - **Categoría:** frontend, ops  
  - **Criterio:** UI muestra aviso explícito si chainId ≠ deployment; prueba manual registrada.

- [ ] `make dev-e2e-check` pasa en limpio  
  - **Severidad:** high  
  - **Categoría:** ops  
  - **Criterio:** CI o instrucciones locales reproducibles; fallos con mensaje accionable.

---

## 3. CDK Native Gas E2E

- [ ] **Demo CDK native-gas** reproducible (chain-up → env → deploy → web → lectura chain status)  
  - **Severidad:** high  
  - **Categoría:** chain, ops, docs  
  - **Criterio:** sección dedicada en `docs/CHAIN_RUNBOOK.md` o doc derivado; incluye `cast chain-id` y troubleshooting funding ARM.

- [ ] `make chain-security-check` exitoso cuando el entorno está levantado  
  - **Severidad:** medium  
  - **Categoría:** chain, ops  
  - **Criterio:** script documenta fallos típicos (Docker, Kurtosis, RPC).

- [ ] `RESERVEX_EXPECT_CHAIN_ID` usado en demos internas donde aplique  
  - **Severidad:** medium  
  - **Categoría:** contracts, ops  
  - **Criterio:** ejemplo en `contracts/.env.example` y runbook.

- [ ] Deploy CDK + indexer CDK + API con mismo `RESERVEX_DEPLOYMENT_PROFILE=cdk`  
  - **Severidad:** high  
  - **Categoría:** ops, indexer, api  
  - **Criterio:** checklist manual o script que verifique JSON y `indexed-state` chainId.

---

## 4. Contratos

- [ ] `npx hardhat compile` y `npx hardhat test` verdes  
  - **Severidad:** critical  
  - **Categoría:** contracts, security  
  - **Criterio:** CI security workflow verde.

- [ ] `npm run security:all` (solhint + slither si instalado) sin sorpresas no documentadas  
  - **Severidad:** high  
  - **Categoría:** security  
  - **Criterio:** hallazgos listados en `docs/SECURITY_AUDIT.md` con estado.

- [ ] **Invariant / fuzz tests** ampliados (pool reserve, fee sum, router path, arb minProfit)  
  - **Severidad:** high  
  - **Categoría:** contracts, security  
  - **Criterio:** nuevo archivo de test o suite dedicada; tiempo de corrida acotado para CI (documentado).

- [ ] Interfaces públicas cambiadas solo con sincronización ABIs/generated/SDK  
  - **Severidad:** critical  
  - **Categoría:** contracts, ops  
  - **Criterio:** checklist en PR template o aquí sección “Propagar cambios”.

---

## 5. Pools y liquidez

- [ ] Política explícita de **seed liquidity** vs LP externo (quién pone capital inicial, riesgo, disclosures)  
  - **Severidad:** high  
  - **Categoría:** economics, product  
  - **Criterio:** párrafo en `docs/TREASURY_POLICY.md` o doc LP.

- [ ] **Pool Health Score** visible (aunque sea v1 off-chain desde indexer)  
  - **Severidad:** high  
  - **Categoría:** economics, frontend, admin  
  - **Criterio de aceptación:** cada pool muestra liquidez, volumen (periodo), métrica revenue/TVL o proxy, desbalance o ratio de reservas, slippage estimado en trade tamaño referencia, y estado **Healthy / Underused / Imbalanced / High Risk / Deprecate Candidate** con definición en `docs/POOL_PROFITABILITY.md`.

- [ ] MVP **StableSwap / curva estable** evaluado (diseño + timeline) sin implementar aún si no está cerrado el núcleo  
  - **Severidad:** low  
  - **Categoría:** contracts, product  
  - **Criterio:** ADR corto “post-núcleo” enlazado desde ROADMAP.

---

## 6. Arbitraje

- [ ] Oportunidades UI/API marcadas como **informativas** si no hay garantía de profit  
  - **Severidad:** high  
  - **Categoría:** product, frontend, api  
  - **Criterio:** copy + tests de snapshot que no afirman ejecución rentable.

- [ ] **Route quality score** (documentado) — incluso v0 heurística  
  - **Severidad:** medium  
  - **Categoría:** api, product  
  - **Criterio:** doc + campo opcional en respuesta de opportunities.

- [ ] Executor on-chain: tests cubren minProfit, pausa, risk por hop, rutas mal formadas  
  - **Severidad:** critical  
  - **Categoría:** security, contracts  
  - **Criterio:** `ReserveX.security.test.ts` (o equivalente) referenciado en SECURITY_AUDIT.

---

## 7. Treasury

- [ ] Página o panel **Treasury Transparency** (balances por bucket/token, fuente indexer o readContract, etiquetas real/indexer/modelo)  
  - **Severidad:** high  
  - **Categoría:** frontend, economics  
  - **Criterio:** sin USD inventado; mismatch de red visible; enlazo a `docs/TREASURY_SECURITY.md`.

- [ ] Eventos críticos de treasury trazables (docs + indexer)  
  - **Severidad:** medium  
  - **Categoría:** indexer, docs  
  - **Criterio:** lista de eventos indexados en `docs/INDEXER_SECURITY.md` o treasury doc.

---

## 8. Economía

- [ ] `apps/web/src/lib/economics/*` y `/admin/economics` mantienen **dataQuality** (real / lite / future) visible  
  - **Severidad:** medium  
  - **Categoría:** economics, frontend  
  - **Criterio:** revisión visual + API snapshot incluye disclaimer.

- [ ] Comparación **ingresos vs incentivos** (aunque sea tabla manual en admin)  
  - **Severidad:** medium  
  - **Categoría:** economics  
  - **Criterio:** definición en `docs/POOL_PROFITABILITY.md` implementada parcialmente en UI o export CSV futuro documentado.

- [ ] Campaign / incentivos: reglas de paro documentadas (`docs/INCENTIVES_POLICY.md`) y reflejadas en checklist operativo  
  - **Severidad:** medium  
  - **Categoría:** economics, ops  
  - **Criterio:** runbook “cómo dar de baja una campaña”.

---

## 9. API / Enterprise

- [ ] **Versión de API** y política de breaking changes (header o path `/v1`)  
  - **Severidad:** medium  
  - **Categoría:** api, docs  
  - **Criterio:** `ENTERPRISE_API_GUIDE.md` actualizado.

- [ ] **Pricing** alineado con `docs/API_MONETIZATION.md` (aunque sea “no comercial aún”)  
  - **Severidad:** low  
  - **Categoría:** product, docs  
  - **Criterio:** tabla plan + estado “mock / pilot / live”.

- [ ] Auth de API: si hay keys reales, **hash + rotación** documentada; si es mock, etiqueta clara  
  - **Severidad:** high  
  - **Categoría:** security, api  
  - **Criterio:** `docs/SECRETS_MANAGEMENT.md` + código sin “falsa seguridad”.

- [ ] SLA / límites / rate limit documentados para integradores  
  - **Severidad:** medium  
  - **Categoría:** docs, api  
  - **Criterio:** sección en enterprise guide.

---

## 10. Indexer

- [ ] Escritura atómica de `indexed-state.json` y recuperación ante RPC caído  
  - **Severidad:** high  
  - **Categoría:** indexer, ops  
  - **Criterio:** `docs/INDEXER_SECURITY.md` + prueba manual.

- [ ] **Mismatch** deployment vs RPC detectado y logueado claramente  
  - **Severidad:** high  
  - **Categoría:** indexer, security  
  - **Criterio:** mensaje observable en logs o status.

- [ ] Comandos `indexer:status` / reindex documentados para operadores  
  - **Severidad:** medium  
  - **Categoría:** docs, ops  
  - **Criterio:** runbook actualizado.

---

## 11. Web / UX

- [ ] **Network / Deployment mismatch** universal en flujos que leen contratos  
  - **Severidad:** high  
  - **Categoría:** frontend, security  
  - **Criterio:** componentes de aviso activos en swap principales; prueba en wallet red equivocada.

- [ ] Modo **simple** (swap + estado) vs **pro** (arbitrage avanzado) definido en IA/UX  
  - **Severidad:** medium  
  - **Categoría:** product, frontend  
  - **Criterio:** issue o diseño Figma + criterios de qué entra en cada modo.

- [ ] Transacciones: éxito solo con **receipt** confirmado  
  - **Severidad:** high  
  - **Categoría:** frontend, security  
  - **Criterio:** revisión de hooks swap/liquidity.

- [ ] Sin `dangerouslySetInnerHTML` con datos no confiables  
  - **Severidad:** medium  
  - **Categoría:** frontend, security  
  - **Criterio:** grep limpio o justificación.

---

## 12. Admin

- [ ] Acciones sensibles con **confirmación** y vista de calldata/parámetros  
  - **Severidad:** high  
  - **Categoría:** frontend, security  
  - **Criterio:** patrón AdminDangerZone / preview documentado.

- [ ] Audit log file-based o DB para eventos admin listados en checklist seguridad  
  - **Severidad:** medium  
  - **Categoría:** security, api  
  - **Criterio:** `docs/ACCESS_CONTROL_MATRIX.md` referencia qué se registra.

- [ ] Login admin mock **no** es única barrera para movimientos de treasury on-chain  
  - **Severidad:** critical  
  - **Categoría:** security, product  
  - **Criterio:** documentado en ADMIN_GUIDE / SECURITY_NOTES.

---

## 13. Seguridad

- [ ] `docs/SECURITY_AUDIT.md` mantenido con severidad/estado/remediation  
  - **Severidad:** high  
  - **Categoría:** docs, security  
  - **Criterio:** última fecha + owner.

- [ ] **Bug bounty** borrador (scope out, no custodia, testnet)  
  - **Severidad:** medium  
  - **Categoría:** docs, security  
  - **Criterio:** archivo `docs/BUG_BOUNTY_DRAFT.md` o sección en SECURITY_NOTES.

- [ ] Plan multisig/timelock antes de testnet pública ancho  
  - **Severidad:** high  
  - **Categoría:** security, ops  
  - **Criterio:** checklist en INCIDENT_RESPONSE o ACCESS_CONTROL_MATRIX.

- [ ] Secretos: ningún `NEXT_PUBLIC_*` con claves; `.env` en `.gitignore`  
  - **Severidad:** critical  
  - **Categoría:** security, ops  
  - **Criterio:** `npm run` / script grep en dev-e2e-check si aplica.

---

## 14. CDK / Chain Ops

- [ ] Runbook: chain reset, enclave corrupto, RPC equivocado  
  - **Severidad:** high  
  - **Categoría:** chain, ops  
  - **Criterio:** `docs/INCIDENT_RESPONSE.md` cubre CDK devnet.

- [ ] Variables de servicio Kurtosis revisadas tras upgrades del pack  
  - **Severidad:** medium  
  - **Categoría:** chain  
  - **Criterio:** comentario en `chain/cdk/scripts` o CHANGELOG interno.

---

## 15. Docs

- [ ] **Índice maestro**: este archivo + enlace desde README principio  
  - **Severidad:** low  
  - **Categoría:** docs  

- [ ] Tabla “vivo hoy / lite / futuro” sincronizada con README estado MVP  
  - **Severidad:** medium  
  - **Categoría:** docs, product  
  - **Criterio:** una sola fuente referenciada (README o aquí § Diagnóstico).

- [ ] Checklist **testnet pública** y **demo** (secciones 16–17) revisadas trimestralmente  
  - **Severidad:** info  
  - **Categoría:** docs  

---

## 16. Demo

- [ ] **Demo 5 minutos** (script o video + comandos): un swap + ver treasury/indexer opcional  
  - **Severidad:** high  
  - **Categoría:** docs, product  
  - **Criterio:** `docs/DEMO_5MIN.md` o README sección; tiempo medido.

- [ ] Dataset mock claramente etiquetado en la demo  
  - **Severidad:** medium  
  - **Categoría:** product  
  - **Criterio:** disclaimer visible.

---

## 17. Testnet pública futura

- [ ] Explorador estable o alternativa de trazabilidad  
  - **Severidad:** high  
  - **Categoría:** chain, ops  

- [ ] Monitoreo 24/7 mínimo (`docs/MONITORING.md` operativo)  
  - **Severidad:** high  
  - **Categoría:** ops, security  

- [ ] Auditoría externa + remediations cerradas **o** alcance explícito aceptado  
  - **Severidad:** critical  
  - **Categoría:** security  

- [ ] Faucet / control de abuso documentado  
  - **Severidad:** medium  
  - **Categoría:** chain, ops  

- [ ] Política legal/compliance revisada (sin fiat real en core)  
  - **Severidad:** info  
  - **Categoría:** product  

---

# Prioridad recomendada

Orden alineado al pedido del equipo (cerrar núcleo antes de features nuevas). Las viñetas son **épicas**; el detalle está en la checklist.

## Ahora (antes de sumar features)

1. **Full-local-demo** — flujo único reproducible Hardhat + web + mismatch visible.  
2. **Full-cdk-demo** — mismo para native-gas con runbook y validación chainId.  
3. **dev-e2e-check robusto** — fallos claros; opcionalmente ampliar verificaciones sin romper CI.  
4. **health-check robusto** — cubre RPC, deployment, APIs cuando estén levantadas.  
5. **validate-deployment robusto** — bytecode + chainId + addresses críticas; documentar falsos positivos.  
6. Copy y UX: **real vs lite vs futuro** en pantallas críticas.

## Siguiente (producto + economía)

7. **Pool Health Score** (v1 desde indexer + admin).  
8. **Treasury Transparency** (lecturas honestas, sin USD mock).  
9. **Dynamic fees** — ADR + prototipo solo si el núcleo está verde.  
10. **StablePool / curva estable** — solo después de ADR y recursos; no paralelizar con núcleo inestable.  
11. **Market Maker API** — endpoints y auth claros; panel menos mock.  
12. **Invariant tests** ampliados en contratos.  
13. **Liquidity Campaign Manager** — off-chain MVP con reglas de paro.  
14. **Demo script 5 minutos**.

## Después (testnet pública / mainnet-ready)

15. **Audit readiness** (scope, fixes, bug bounty).  
16. **Testnet pública** con monitoreo, faucet, explorador.  
17. **LPs / market makers**: programa explícito, riesgos, KYB opcional off-chain (sin KYC en core) — ver criterios abajo.

---

## Próximos pasos (acciones concretas sobre archivos)

| Tarea | Archivos / rutas típicas |
|-------|---------------------------|
| Pool Health v1 | `apps/web/src/lib/economics/pool-profitability.ts`, admin pools, `docs/POOL_PROFITABILITY.md` |
| Treasury Transparency | `apps/web/src/app/.../treasury`, `GET /api/treasury`, indexer `treasuryEvents` |
| Demo 5 min | `README.md`, nuevo `docs/DEMO_5MIN.md`, `scripts/demo-*.ts` |
| API versioning | `apps/api/src/*`, `ENTERPRISE_API_GUIDE.md`, Next routes |
| Invariant tests | `contracts/test/*.ts`, posible `foundry` futuro — hoy Hardhat |
| Campaign manager | `apps/web/src/lib/economics/policy-incentives.ts`, admin, storage MVP |
| Bug bounty draft | `docs/BUG_BOUNTY_DRAFT.md` |

---

## Criterio: “ReserveX está vivo”

- Swap y liquidez funcionan en **Hardhat local** con deployment + web alineados.  
- `make dev-e2e-check` pasa; contratos `compile` + `test` en verde.  
- Al menos un **demo documentado** ejecutado por alguien fuera del autor original sin bloqueos crípticos.  
- **No** se presentan datos mock como on-chain sin etiqueta.

## Criterio: “ReserveX puede ir a testnet pública”

- Criterios “vivo” + **CDK demo** reproducible o red pública estable definida.  
- `validate-deployment` + health-check operativos en esa red.  
- **Auditoría** o documento de riesgo explícito aceptado por stakeholders.  
- Monitoreo mínimo e **incident response** probado en ensayo de mesa.  
- Multisig/timelock o plan publicado para funciones **owner**.

## Criterio: “ReserveX puede buscar LPs / market makers”

- **Pool Health** y **treasury transparency** suficientes para due diligence básica.  
- **API** con versioning + límites + términos; MM no depende solo de mocks.  
- Estrategia de **incentivos** con tope y KPI; runbook de paro.  
- Riesgos de **curva v2** para stables comunicados; roadmap StableSwap si aplica.  
- Sin promesas de retorno fijo; documentación legal revisada para partners.

---

## Qué NO conviene hacer todavía

- Governance token, RXD, crédito/lending real, stablecoin RXD, fiat real on-chain.  
- Reemplazar Polygon CDK por otro stack.  
- Reescribir frontend o contratos “desde cero”.  
- Enterprise “production-grade” sin auth y SLAs reales cerrados.  
- StableSwap / dynamic fees **antes** de congelar núcleo y demos E2E.

---

*Mantener este documento como fuente viva: marcar checks en PRs y actualizar severidades si el riesgo cambia.*
