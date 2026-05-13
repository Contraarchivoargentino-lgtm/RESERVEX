export type DataQuality = "real" | "lite" | "future";

export type ApiPlanId = "free" | "pro" | "enterprise" | "market_maker";

export type ApiPlan = {
  id: ApiPlanId;
  name: string;
  monthlyNote: string;
  included: string[];
  limits: string[];
};

export const API_PLANS: ApiPlan[] = [
  {
    id: "free",
    name: "Free",
    monthlyNote: "Descubrimiento / testnet. Sin SLA.",
    included: ["Lectura de quote acotada", "Rate limit bajo"],
    limits: ["Sin build-arbitrage prioritario", "Sin webhooks"],
  },
  {
    id: "pro",
    name: "Pro",
    monthlyNote: "Integradores con volumen moderado.",
    included: ["Quote + build-swap con clave API", "Mayor rate limit"],
    limits: ["Arbitraje informativo; ejecución siempre wallet"],
  },
  {
    id: "enterprise",
    name: "Enterprise",
    monthlyNote: "Acuerdos comerciales; métricas avanzadas (roadmap).",
    included: ["Ventanas de soporte", "Términos personalizados (off-chain)"],
    limits: ["Webhooks: ver docs (estado mock/lite en MVP)"],
  },
  {
    id: "market_maker",
    name: "Market Maker",
    monthlyNote: "Operadores profesionales; riesgo propio.",
    included: ["Límites negociados", "Posible fee sobre volumen ejecutado (futuro)"],
    limits: ["Requiere compliance interno del operador"],
  },
];

export type ApiMetricSample = { label: string; value: string; quality: DataQuality; hint?: string };

/** Métricas ilustrativas: ninguna promete ingresos reales salvo que conectes billing/analytics. */
export function getApiRevenueMetricsDemo(): ApiMetricSample[] {
  return [
    { label: "Requests (30d)", value: "12.4k", quality: "lite", hint: "Estimación demo; conectá analytics real." },
    { label: "Quoted volume (atoms)", value: "8.2e12", quality: "lite" },
    { label: "Built transactions", value: "840", quality: "lite" },
    { label: "Executed volume (on-chain)", value: "—", quality: "future", hint: "Requiere indexación de txs firmadas vía partner." },
    { label: "API revenue (estimado)", value: "—", quality: "future", hint: "Modelo de pricing off-chain / Stripe futuro." },
  ];
}
