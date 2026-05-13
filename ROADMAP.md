# Roadmap ReserveX

**Checklist maestro (estado del núcleo, gaps, priorización “Ahora / Siguiente / Después”, criterios testnet/LP):** [`docs/RESERVEX_MASTER_CHECKLIST.md`](docs/RESERVEX_MASTER_CHECKLIST.md). Cerrar el núcleo y demos E2E antes de abrir fases que aumenten superficie (StableSwap, crédito, governance token, RXD, etc.).

**Fase 1 — DEX stablecoin MVP**  
Contratos core, tokens mock, pools constant product, router y swaps en testnet/local.

**Fase 2 — Router multi-hop**  
Motor de rutas en TypeScript + validación contra pools reales/indexer.

**Fase 3 — Arbitraje minorista/mayorista**  
Ejecutor con `minProfit`, simulaciones y paneles operativos.

**Fase 4 — API empresarial**  
Endpoints estables (`/api/quote`, `build-swap`, `build-arbitrage`, claves y límites).

**Fase 5 — Treasury y analytics avanzados**  
Indexer PG, métricas tipo Token Terminal / DeFiLlama, buckets de tesorería.

**Fase 6 — ReserveX Devnet / preparación de chain**  
Config en `chain-config/`, RXG conceptual; sin mainnet de producto.

**Fase 7 — Integración Uniswap v4 / pools externos**  
Hooks o enrutamiento hacia liquidez externa según riesgo y gobernanza.

**Fase 8 — Vaults de liquidez gestionada**  
Estrategias no custodiales con límites explícitos y disclosure.

**Fase 9 — Mercados fiat-tokenizados**  
Activos con emisores terceros; sin procesamiento de fiat desde el core.

**Fase 10 — Capa de crédito colateralizada**  
Préstamos sólo con marco legal y riesgo maduro (posterior a FX).

**Fase 11 — Governance**  
Multisig → timelock → voto on-chain según madurez del protocolo.

**Fase 12 — Unidad RXD (reserva futura)**  
Sólo con reservas demostrables, liquidez profunda, gobernanza y compliance adecuados.

---

*Fases 1–6 se solapan con el trabajo descrito en `ARCHITECTURE.md`, `RESERVEX_CHAIN.md` y la documentación de API.*
