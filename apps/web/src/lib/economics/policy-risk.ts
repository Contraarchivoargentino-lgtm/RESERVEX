/**
 * Política de riesgo por categoría. `RiskCategory` en Solidity: A_StableCore=0 … X_Blocked=4.
 */

export type FieldSource = "onChain" | "policyOnly";

export type RiskCategoryPolicy = {
  index: number;
  name: string;
  /** Campos que el RiskManager puede exponer on-chain hoy. */
  maxSwapAmount: { value: string; source: FieldSource; notes?: string };
  recommendedMaxSlippageBps: { value: number; source: FieldSource };
  riskWeight: { value: number; source: FieldSource };
  /** Énfasis documental de fee treasury/risk (no reemplaza PoolFees). */
  treasuryShareEmphasisBps: { value: number; source: FieldSource };
  riskFundShareEmphasisBps: { value: number; source: FieldSource };
  incentiveEligibility: { value: boolean; source: FieldSource };
  experimentalNoTreasurySubsidyDefault: { value: boolean; source: FieldSource };
  requiresSponsorForIncentives: { value: boolean; source: FieldSource };
  higherFeeLane: { value: "stable_core" | "blue_chip" | "experimental" | "fiat_token_future"; source: FieldSource };
  lowerMaxSwapVsCore: { value: boolean; source: FieldSource };
};

/** Valores de política; owner debe reflejar límites operativos on-chain donde aplique. */
export const RISK_POLICY_BY_CATEGORY: RiskCategoryPolicy[] = [
  {
    index: 0,
    name: "A_StableCore",
    maxSwapAmount: { value: "policy: alto (ajustar por pool)", source: "policyOnly", notes: "Configurar vía RiskManager.setMaxSwapAmount" },
    recommendedMaxSlippageBps: { value: 50, source: "policyOnly" },
    riskWeight: { value: 1, source: "policyOnly" },
    treasuryShareEmphasisBps: { value: 100, source: "policyOnly" },
    riskFundShareEmphasisBps: { value: 100, source: "policyOnly" },
    incentiveEligibility: { value: true, source: "policyOnly" },
    experimentalNoTreasurySubsidyDefault: { value: false, source: "policyOnly" },
    requiresSponsorForIncentives: { value: false, source: "policyOnly" },
    higherFeeLane: { value: "stable_core", source: "policyOnly" },
    lowerMaxSwapVsCore: { value: false, source: "policyOnly" },
  },
  {
    index: 1,
    name: "B_BlueChip",
    maxSwapAmount: { value: "policy: medio", source: "policyOnly" },
    recommendedMaxSlippageBps: { value: 75, source: "policyOnly" },
    riskWeight: { value: 1.25, source: "policyOnly" },
    treasuryShareEmphasisBps: { value: 120, source: "policyOnly" },
    riskFundShareEmphasisBps: { value: 120, source: "policyOnly" },
    incentiveEligibility: { value: true, source: "policyOnly" },
    experimentalNoTreasurySubsidyDefault: { value: false, source: "policyOnly" },
    requiresSponsorForIncentives: { value: false, source: "policyOnly" },
    higherFeeLane: { value: "blue_chip", source: "policyOnly" },
    lowerMaxSwapVsCore: { value: false, source: "policyOnly" },
  },
  {
    index: 2,
    name: "C_Ecosystem",
    maxSwapAmount: { value: "policy: medio-bajo", source: "policyOnly" },
    recommendedMaxSlippageBps: { value: 100, source: "policyOnly" },
    riskWeight: { value: 1.5, source: "policyOnly" },
    treasuryShareEmphasisBps: { value: 140, source: "policyOnly" },
    riskFundShareEmphasisBps: { value: 140, source: "policyOnly" },
    incentiveEligibility: { value: true, source: "policyOnly" },
    experimentalNoTreasurySubsidyDefault: { value: false, source: "policyOnly" },
    requiresSponsorForIncentives: { value: true, source: "policyOnly" },
    higherFeeLane: { value: "fiat_token_future", source: "policyOnly" },
    lowerMaxSwapVsCore: { value: true, source: "policyOnly" },
  },
  {
    index: 3,
    name: "D_Experimental",
    maxSwapAmount: { value: "policy: bajo", source: "policyOnly" },
    recommendedMaxSlippageBps: { value: 150, source: "policyOnly" },
    riskWeight: { value: 2, source: "policyOnly" },
    treasuryShareEmphasisBps: { value: 180, source: "policyOnly" },
    riskFundShareEmphasisBps: { value: 180, source: "policyOnly" },
    incentiveEligibility: { value: false, source: "policyOnly" },
    experimentalNoTreasurySubsidyDefault: { value: true, source: "policyOnly" },
    requiresSponsorForIncentives: { value: true, source: "policyOnly" },
    higherFeeLane: { value: "experimental", source: "policyOnly" },
    lowerMaxSwapVsCore: { value: true, source: "policyOnly" },
  },
  {
    index: 4,
    name: "X_Blocked",
    maxSwapAmount: { value: "0", source: "onChain" },
    recommendedMaxSlippageBps: { value: 0, source: "policyOnly" },
    riskWeight: { value: 99, source: "policyOnly" },
    treasuryShareEmphasisBps: { value: 0, source: "policyOnly" },
    riskFundShareEmphasisBps: { value: 0, source: "policyOnly" },
    incentiveEligibility: { value: false, source: "policyOnly" },
    experimentalNoTreasurySubsidyDefault: { value: true, source: "policyOnly" },
    requiresSponsorForIncentives: { value: true, source: "policyOnly" },
    higherFeeLane: { value: "experimental", source: "policyOnly" },
    lowerMaxSwapVsCore: { value: true, source: "policyOnly" },
  },
];

export function riskPolicyForCategoryIndex(index: number): RiskCategoryPolicy | undefined {
  return RISK_POLICY_BY_CATEGORY.find((r) => r.index === index);
}
