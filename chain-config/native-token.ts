/**
 * Especificación del token nativo RXG (ReserveX Gas).
 * Contrato L1 del gas token lo despliega el pack CDK cuando `gas_token_enabled` está activo (perfil Kurtosis native-gas).
 * Ver docs/RXG_NATIVE_GAS.md
 */

export type NativeTokenSpec = {
  symbol: string;
  name: string;
  decimals: number;
  roles: {
    gas: string;
    governance: string;
    sequencerEconomics: string;
    apiDiscounts: string;
    liquidityIncentives: string;
    treasuryAlignment: string;
  };
  issuance: "none_mvp" | "genesis_future" | "emissions_governed_future";
  complianceNote: string;
};

export const RXG_TOKEN_SPEC: NativeTokenSpec = {
  symbol: "RXG",
  name: "ReserveX Gas",
  decimals: 18,
  roles: {
    gas: "Pago de fees de ejecución y priorización opcional acotada por política.",
    governance: "Parámetros de protocolo, listas de riesgo y asignación de fees de red (con timelock futuro).",
    sequencerEconomics: "Stake/slashes o distribución de fees al operador de secuencia según stack elegido (diseño futuro).",
    apiDiscounts: "Créditos o retenciones para planes enterprise acordados off-chain + verificación on-chain mínima.",
    liquidityIncentives: "Programas coordinados con pools y tesorería sin promesa de retorno en MVP.",
    treasuryAlignment: "Porción de base fee y, más adelante, MEV compartido bajo reglas fijas aprobadas por gobernanza.",
  },
  /** Con CDK + `gas_token_enabled`, el gas nativo L2 se liga a un ERC20 en L1 — ver docs/RXG_NATIVE_GAS.md */
  issuance: "genesis_future",
  complianceNote:
    "RXG como gas nativo real requiere configuración de rollup (ERC20 gas token en L1). Este repo versiona params/scripts de apoyo; la emisión, listados y compliance dependen del despliegue productivo y asesoría legal.",
};
