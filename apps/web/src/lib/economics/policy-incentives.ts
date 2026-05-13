/**
 * Campañas de liquidez (MVP off-chain / admin). Sin incentivo infinito ni sin KPI.
 */

export type CampaignStatus = "draft" | "active" | "paused" | "ended" | "cancelled";

export type LiquidityCampaign = {
  id: string;
  campaignBudget: string;
  startBlock: string;
  endBlock: string;
  targetPool: string;
  targetTVL: string;
  targetVolume: string;
  maxReward: string;
  rewardToken: string;
  status: CampaignStatus;
  /** Pools experimentales exigen sponsor con fondo acreditado (documental). */
  sponsorAddress?: string;
  sponsorFunded: boolean;
};

export function validateLiquidityCampaign(c: Partial<LiquidityCampaign>): string[] {
  const errors: string[] = [];
  if (!c.id?.trim()) errors.push("id requerido");
  if (!c.targetPool?.trim()) errors.push("targetPool requerido");
  if (!c.campaignBudget || BigInt(c.campaignBudget || "0") <= 0n) errors.push("campaignBudget debe ser > 0");
  if (!c.targetTVL || BigInt(c.targetTVL || "0") <= 0n) errors.push("targetTVL (KPI) requerido");
  if (!c.targetVolume || BigInt(c.targetVolume || "0") <= 0n) errors.push("targetVolume (KPI) requerido");
  if (!c.maxReward || BigInt(c.maxReward || "0") <= 0n) errors.push("maxReward requerido");
  if (!c.rewardToken?.trim()) errors.push("rewardToken requerido");

  const sb = c.startBlock ? BigInt(c.startBlock) : undefined;
  const eb = c.endBlock ? BigInt(c.endBlock) : undefined;
  if (sb === undefined) errors.push("startBlock requerido");
  if (eb === undefined) errors.push("endBlock requerido");
  if (sb !== undefined && eb !== undefined && eb <= sb) errors.push("endBlock debe ser > startBlock");

  return errors;
}

/** Regla operativa: si no hay volumen en ventana, campaña debe pausarse (evaluación off-chain). */
export function shouldPauseIncentiveForNoVolume(recentVolume: bigint, minVolume: bigint): boolean {
  return recentVolume < minVolume;
}
