# ReserveX Chain — visión de appchain / L2

> **Estado actual del código:** el MVP corre sobre **EVM pública o local** (p. ej. Base, Hardhat). **No hay una blockchain “ReserveX” desplegada como L1/L2 propia** en este repositorio; lo siguiente describe la **visión** y preparación (`chain-config/`, documentación).

## Visión

**ReserveX Chain** es una blockchain **compatible EVM**, concebida como **capa de liquidación y ejecución** para:

- intercambios especializados en **stablecoins** y, a futuro, **mercados FX fiat-tokenizados** (vía emisores/activos terceros);
- **arbitraje** minorista y mayorista con políticas claras (sin promover abuso tipo sandwich);
- **tesorería protocolaria** alineada con fees de red y, más adelante, con MEV compartido de forma gobernada;
- **API empresarial** y carriles de ejecución diferenciados (públicos vs. acuerdos institucionales).

El **MVP actual** sigue en **EVM local / testnets públicas**. Este documento y el módulo `chain-config/` **no despliegan** mainnet, **no lanzan** rollup real ni **bridge** productivo: preparan **nomenclatura, políticas y hooks** para migrar después a **OP Stack**, **Polygon CDK** u otra pila (p. ej. **Avalanche L1** como red propia).

## Por qué una chain propia

| Enfoque | Pros | Contras |
|--------|------|--------|
| **DEX solo en chain ajena** | Menor complejidad operativa; liquidez compartida con el ecosistema host. | Fees y congestión del L1/L2 host; menos control sobre reglas de gas, ordenación y cumplimiento UX para FX/stable. |
| **DEX en chain propia (appchain/L2)** | **Gas y políticas** adaptadas a swaps estables y a clientes enterprise; **ordenación** y **MEV** pueden acotarse por diseño; **nativo RXG** alinea incentivos (secuenciador, tesorería, descuentos API). | Mayor responsabilidad de infraestructura, bridge, seguridad y gobernanza. |

ReserveX Chain apunta a **especialización**: la red es el **producto**, no solo un contrato en una cadena genérica.

## Token nativo **RXG** (conceptual)

- **Gas**: unidad de pago de fees de ejecución (ver `chain-config/gas-policy.ts`).
- **Gobernanza**: parámetros de protocolo, listas de riesgo, upgrades de contratos core (futuro timelock/multisig + voto).
- **Economía del secuenciador / staking**: parte del flujo de fees y/o emisión controlada puede destinarse a operadores de red (diseño futuro; no implementado).
- **Descuentos API**: tarifas reducidas o créditos en RXG para planes enterprise acordados (off-chain + contratos de billing futuros).
- **Incentivos de liquidez**: programas coordinados con tesorería (sin prometer rendimientos en MVP).
- **Alineación con tesorería**: política fiscal on-chain documentada (porcentaje de base fee a buckets `Treasury` / `Growth` / etc.).

Para **RXG como gas nativo on-chain**, el camino técnico es **Polygon CDK / Agglayer** con **`gas_token_enabled`** y stack **cdk-erigon** (ver tests `gas-token/auto.yml` del pack Kurtosis), no el código del frontend. Guía operativa en **`docs/RXG_NATIVE_GAS.md`** y params **`chain/cdk/params-native-gas.yml`**. Hasta no activar ese modo en el nodo, el símbolo RXG en wallets puede ser solo cosmético.

## Tesorería en la chain

La tesorería on-chain existente (`ReserveXTreasury`) se complementa, en la visión chain, con:

- **ingresos por fees de ejecución** (fracción del gas definida en política);
- **fees del DEX y arbitraje** (ya en contratos);
- **MEV sharing** futuro, sujeto a gobernanza.

Todo ello **sin custodia** de fondos de usuarios: wallets firman transacciones; la tesorería recibe solo lo que el protocolo define.

## Modelo de gas (resumen)

- **Swaps entre stables**: **base baja** (tramos fijos o multiplicadores reducidos respecto al genérico).
- **Ejecuciones de arbitraje** (contratos tipo `ReserveXArbitrageExecutor`): **premium** para internalizar coste de inclusion y riesgo operativo.
- **Subsidios enterprise** (futuro): cupos o reembolsos parciales gobernados; no billing real en MVP.
- **Derivación**: parte del gas a **tesorería**, parte a **operación de red / burn / recompensas** según fase (ver `gas-policy.ts`).

## MEV y arbitraje

- El arbitraje **legítimo** **reequilibra** precios entre pools.
- Política explícita: **no** fomentar **sandwich** ni extracción abusiva hacia retail; detalles en `MEV_POLICY.md`.
- Futuro: **carriles privados** para instituciones/bots y **reparto de MEV** con tesorería bajo reglas fijas.

## Mercados fiat-tokenizados (futuro)

- Integración con **emisores o activos terceros**; ReserveX **no** procesa fiat off-chain en el MVP.
- Taxonomía de tokens (`fiat_token`, etc.) ya preparada en el frontend; la chain permitiría **FX on-chain** con liquidez dedicada y riesgo por par.

## Roadmap hacia appchain / L2

Ver `ROADMAP.md` (fases Devnet → Testnet → beta de chain → bridge → FX → crédito → unidad de reserva **RXD**).

## Gate antes de Devnet

ReserveX Chain queda **postergada hasta validar el MVP testnet**. Antes de elegir OP Stack, Polygon CDK o Avalanche L1, el proyecto debe demostrar:

- swaps wallet-to-contract funcionando en testnet;
- métricas indexadas desde eventos reales;
- flujo de liquidez y treasury verificable;
- política de riesgo clara;
- coste operativo y bridge model entendidos.

La estrategia concreta está en `chain-config/DEVNET_STRATEGY.md`.

## Referencias en repo

- `chain-config/` — configuración y políticas mock.
- `docs/RXG_NATIVE_GAS.md` — gas nativo RXG vía CDK (ERC20 L1 + rollup).
- `MEV_POLICY.md` — MEV/arbitraje.
- `BRIDGE_ARCHITECTURE.md` — bridge (mock / futuro canónico).
- `indexers/` — explorador, indexer, métricas (estructura preparada).
