# Seguridad — ReserveXRiskManager

- **ACL**: pausas, categorías, whitelist de tokens y límites `maxSwapAmount` son **solo owner**.
- **assertSwapAllowed en cada swap de pool**: categoría bloqueada, pausa, token no permitido y tope de tamaño se aplican también al **segundo hop del arbitraje** vía el ejecutor.
- **Denominación**: los límites aplican al `amountIn` del token de entrada del swap (coherente con la interfaz actual).
- **Riesgo**: owner puede censurar pools (`pause`) o frontrun políticas; separar rol **RiskOps** en multisig para producción.
- **UI**: diagnóstico agregado en `/app/risk` y documento [PROTOCOL_DEFENSE_MODE.md](PROTOCOL_DEFENSE_MODE.md).
