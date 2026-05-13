# Liquidez poseída por la tesorería (Treasury-owned LP)

## Alcance

Este documento describe cómo ReserveX puede **detectar y mostrar** posiciones de liquidez (unidades de LP) donde la **tesorería del protocolo** es titular, **sin** asumir modelos contables off-chain ni valuación fiat.

## Supuesto de contrato

Los pools ReserveX exponen ABI compatible con **ERC-20** para el token de par (LP shares), de modo que `balanceOf(treasury)` en la dirección del **contrato pool** devuelve las unidades de LP custodiadas por la tesorería.

Si el despliegue no usa este patrón, la UI debe mostrar **“no detectado”** y no inferir posiciones.

## Gobernanza y riesgos

- Las posiciones LP conllevan **riesgo de mercado** (impermanent loss) y exposición al comportamiento del pool.
- Cualquier movimiento de LP desde cuentas protocolarias debe seguir la **gobernanza** y los controles operativos documentados en `docs/TREASURY_POLICY.md`.
- La lectura `balanceOf` es **snapshot**: no sustituye auditoría ni reconciliación contra sistemas internos.

## Límites de la UI

- No se muestran montos en USD ni promesas de rendimiento.
- Si falla RPC o el contrato revierte en `balanceOf`, se indica error honesto.
- Para narrativa institucional agregada, ver también `docs/TREASURY_TRANSPARENCY.md` (si está publicado en el repo).
