import type { PoolHealthLabel } from "./pool-health-types";

export type LabelVisual = {
  tone: "emerald" | "cyan" | "amber" | "orange" | "red" | "slate";
  title: string;
  explanation: string;
  recommendation: string;
};

const MAP: Record<PoolHealthLabel, LabelVisual> = {
  Healthy: {
    tone: "emerald",
    title: "Healthy",
    explanation: "Liquidez razonable, desbalance acotado y sin pausa de riesgo.",
    recommendation: "Monitoreo rutinario; mantener fees según política actual.",
  },
  Strategic: {
    tone: "cyan",
    title: "Strategic",
    explanation: "Pool con actividad indexada relevante y señales alineadas a tesorería/operación.",
    recommendation: "Priorizar observabilidad; evaluar incentivos solo con KPI explícitos.",
  },
  Underused: {
    tone: "amber",
    title: "Underused",
    explanation: "Hay liquidez pero poca actividad de swaps detectada en el indexer (o proxy bajo).",
    recommendation: "Revisar utilidad del par, fees y rutas; no aumentar subsidios sin KPI.",
  },
  Imbalanced: {
    tone: "orange",
    title: "Imbalanced",
    explanation: "Reservas desbalanceadas en términos nominales (proxy); puede favorecer arbitraje/rebalanceo.",
    recommendation: "Observar spreads y arbitraje; ajuste de fees solo como recomendación UI.",
  },
  HighRisk: {
    tone: "red",
    title: "High Risk",
    explanation: "Pausado, categoría experimental/alta, o límites restrictivos de swap.",
    recommendation: "No operar hasta revisar riesgo; acciones solo vía gobernanza/ops.",
  },
  DeprecateCandidate: {
    tone: "slate",
    title: "Deprecate candidate",
    explanation: "Poca profundidad y poca actividad; coste operativo puede superar beneficio.",
    recommendation: "Documentar intención de sunsetting; sin automatizar cierre.",
  },
  Unknown: {
    tone: "slate",
    title: "Unknown",
    explanation: "Faltan reservas on-chain o lecturas de riesgo; no se puede puntuar con confianza.",
    recommendation: "Verificar RPC, deployment e indexer.",
  },
};

export function labelVisual(label: PoolHealthLabel): LabelVisual {
  return MAP[label];
}
