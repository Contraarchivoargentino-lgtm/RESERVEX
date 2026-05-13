/**
 * Política de gas conceptual para ReserveX Chain (mock).
 * Valores sin unidad on-chain real hasta definir precio de RXG y base fee.
 */

export type GasFeeClass = "stable_swap" | "generic" | "arbitrage_execution" | "enterprise_api_batch";

export type GasPolicy = {
  /** Multiplicador sobre un coste base abstracto (1.0 = neutral). */
  baseMultiplierByClass: Record<GasFeeClass, number>;
  /** Fracción del fee efectivo destinada a tesorería protocolaria (basis points de la parte protocolaria). */
  treasuryShareOfProtocolFeeBps: number;
  /** Fracción futura a burn (basis points del mismo numerador que share de protocolo). */
  burnShareBps: number;
  /** Fracción futura a recompensas de validadores / secuenciador. */
  validatorRewardShareBps: number;
  /** Cupo diario de gas subsidiado enterprise (unidades abstractas; 0 = desactivado). */
  enterpriseSubsidyQuotaAbstract: number;
  notes: string[];
};

export const DEFAULT_GAS_POLICY: GasPolicy = {
  baseMultiplierByClass: {
    stable_swap: 0.65,
    generic: 1.0,
    arbitrage_execution: 1.35,
    enterprise_api_batch: 0.9,
  },
  treasuryShareOfProtocolFeeBps: 1500,
  burnShareBps: 2500,
  validatorRewardShareBps: 6000,
  enterpriseSubsidyQuotaAbstract: 0,
  notes: [
    "Los multiplicadores son relativos; la implementación real dependerá del OP Stack / CDK / Subnet elegido.",
    "stable_swap: trato preferencial para rutas whitelist de stables core.",
    "arbitrage_execution: premium por inclusión y externalidades de congestión.",
    "enterprise_api_batch: descuento condicionado a acuerdos y límites anti-abuso (futuro).",
    "treasuryShareOfProtocolFeeBps + burnShareBps + validatorRewardShareBps debe sumar 10000 sobre la porción 'protocolo'.",
  ],
};

/** Clasificación heurística futura por selector de contrato / ruta. */
export function classifyTxGasFeeClass(_input: { to?: string; data?: string }): GasFeeClass {
  return "generic";
}
