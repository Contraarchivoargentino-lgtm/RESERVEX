# Seguridad — ReserveXTreasury

- **ACL**: `withdraw` es **solo owner** (`Ownable`). En MVP es una EOA de despliegue; en mainnet debe ser **multisig** y/o **timelock**.
- **receiveFee**: cualquier contrato/usuario puede llamar si transfiere tokens vía `transferFrom`; incrementa `fundBalances`. No otorga poder sobre fondos ajenos ya custodiados.
- **Validaciones**: rechazo de `token == address(0)`, `recipient == address(0)` y `amount == 0` en rutas sensibles.
- **Reentrancia**: `nonReentrant` en depósitos y retiros.
- **ERC20**: `SafeERC20` para transferencias compatibles con tokens no estándar.

Ver también `docs/ACCESS_CONTROL_MATRIX.md`.
