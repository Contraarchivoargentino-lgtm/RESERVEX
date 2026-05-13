import type { PoolHealthLabel } from "@/lib/pool-health";

/**
 * Reglas documentales de liquidez (sin ejecución).
 */
export function liquidityEligibilityNote(
  health: PoolHealthLabel,
  hasKpiCampaign: boolean,
): { eligibleForIncentives: boolean; note: string } {
  if (health === "HighRisk" || health === "Unknown") {
    return {
      eligibleForIncentives: false,
      note: "Pool en alto riesgo o sin datos: no elegible para incentivos de tesorería según política.",
    };
  }
  if (health === "DeprecateCandidate" || health === "Underused") {
    return {
      eligibleForIncentives: false,
      note: "Priorizar KPI y justificación estratégica antes de cualquier incentivo.",
    };
  }
  if (!hasKpiCampaign) {
    return {
      eligibleForIncentives: false,
      note: "Sin campaña con KPI explícito: sin incentivos de protocolo (no incentives without KPI).",
    };
  }
  return {
    eligibleForIncentives: true,
    note: "Elegibilidad documental si la campaña cumple KPI y presupuesto acotado.",
  };
}
