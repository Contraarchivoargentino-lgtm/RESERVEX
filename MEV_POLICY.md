# Política de MEV y arbitraje (ReserveX)

## Objetivos

1. **Proteger al usuario retail** frente a patrones abusivos (p. ej. **sandwich** agresivos en rutas vulnerables).
2. **Permitir arbitraje legítimo** que **reequilibre** pools y mejore la eficiencia del mercado interno.
3. **Alinear incentivos** con la tesorería protocolaria mediante **MEV sharing** futuro, **transparente y gobernado** (no implementado en MVP).

## Lo que ReserveX **no** debe permitir (diseño)

- **Sandwich abuse** sistemático contra usuarios sin defensa: políticas de **slippage**, **deadlines**, listas de riesgo y, en chain propia, **ordenación** que desincentive la inclusión de bundles claramente dañinos para el flujo retail acordado.
- **Fronto-running** que explote información privada de usuarios institucionales sin marco contractual (futuro: carriles privados / commit-reveal donde aplique).

## Arbitraje legítimo

- Ejecución vía contratos (p. ej. `ReserveXArbitrageExecutor`) con **profit mínimo**, **slippage máximo** y **fees** al protocolo.
- El arbitraje debe tender a **corregir desviaciones** entre pools internos (y en el futuro externos), no a extraer renta de ordenes retail pequeñas mediante manipulación deliberada del orden de tx en la misma altura.

## MEV-sharing con tesorería (futuro)

- Porcentaje del MEV capturado por acuerdos de secuenciador/ordenación podría fluir a **ReserveXTreasury** (bucket definido por gobernanza).
- **No implementar** en MVP: solo prerrequisitos documentales y hooks de política (`gas-policy`, `chain-config`).

## Carriles privados (enterprise / bots)

- **Private execution lanes** (conceptuales): espacio para acuerdos con **Market Maker** y API enterprise, sujeto a **KYC/AML** del lado cliente si la jurisdicción lo exige — **fuera del scope del contrato MVP**.
- Objetivo: reducir toxicity y dar **previsibilidad** sin comprometer el modelo no custodial global.

## Implementación

- Este documento **no** añade código de bloqueo de MEV ni ordenación propia todavía.
- La arquitectura modular (`chain-config/`, futuro nodo/sequencer) debe permitir enchufar políticas **después** de elegir stack (OP Stack, CDK, Subnet).

## Descargo

Nada aquí garantiza eliminar todo el MEV en EVM; la política fija **prioridades éticas y de producto** para ReserveX Chain.
