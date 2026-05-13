import type { PoolHealthLabel } from "@/lib/pool-health";

export type OperationalAction =
  | "keep"
  | "monitor"
  | "rebalance"
  | "reduce_incentives"
  | "pause"
  | "deprecate";

export type PoolPolicyDiagnosis = {
  action: OperationalAction;
  summary: string;
  rationale: string[];
};

/**
 * Diagnóstico solo lectura: une salud + riesgo en recomendación operativa (sin ejecutar cambios).
 */
export function diagnosePoolPolicy(label: PoolHealthLabel, paused: boolean, riskCategory: number): PoolPolicyDiagnosis {
  if (paused) {
    return {
      action: "monitor",
      summary: "Pool pausado por protocolo.",
      rationale: ["No promover operaciones hasta levantar la pausa vía gobernanza/ops."],
    };
  }

  switch (label) {
    case "Unknown":
      return {
        action: "monitor",
        summary: "Datos insuficientes para recomendar cambios fuertes.",
        rationale: ["Completar lecturas RPC/indexer antes de ajustar fees o incentivos."],
      };
    case "HighRisk":
      return {
        action: riskCategory >= 3 ? "pause" : "monitor",
        summary: "Riesgo elevado o límites restrictivos.",
        rationale: ["Priorizar transparencia y restricción de exposición; revisar categoría y maxSwap."],
      };
    case "Imbalanced":
      return {
        action: "rebalance",
        summary: "Desalineación de reservas; arbitraje puede ayudar a converger.",
        rationale: ["Evaluar rutas de arbitraje informativas; fees dinámicos solo como sugerencia UI."],
      };
    case "Underused":
      return {
        action: "reduce_incentives",
        summary: "Baja actividad relativa a la liquidez desplegada.",
        rationale: ["Evitar subsidios sin KPI; documentar si el par sigue siendo estratégico."],
      };
    case "DeprecateCandidate":
      return {
        action: "deprecate",
        summary: "Candidato a sunsetting documentado.",
        rationale: ["Sin volumen ni profundidad, coste de mantener el mercado puede superar el beneficio."],
      };
    case "Strategic":
      return {
        action: "keep",
        summary: "Actividad y señales alineadas a operación estratégica.",
        rationale: ["Mantener observabilidad; incentivos solo con KPI explícitos."],
      };
    case "Healthy":
    default:
      return {
        action: "keep",
        summary: "Operación dentro de parámetros esperados.",
        rationale: ["Continuar monitoreo rutinario."],
      };
  }
}
