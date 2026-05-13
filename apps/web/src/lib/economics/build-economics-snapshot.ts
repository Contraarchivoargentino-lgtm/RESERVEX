import { readIndexedState } from "@/lib/indexer-store";
import { buildTreasuryReportFromIndexer, emptyTreasuryReport } from "@/lib/treasury/index";
import { computePoolProfitability } from "./pool-profitability";
import type { LiquidityCampaign } from "./policy-incentives";
import { modelArbitrageRevenue } from "./policy-arbitrage";
import { API_PLANS, getApiRevenueMetricsDemo } from "./api-monetization";
import { RISK_POLICY_BY_CATEGORY } from "./policy-risk";
import { FEE_LANES } from "./policy-fees";

export type EconomicsSnapshot = {
  generatedAt: string;
  disclaimer: string;
  indexer: { present: boolean; chainId?: number; indexedAt?: string; swapsCount: number; treasuryEventsCount: number };
  treasuryReport: ReturnType<typeof buildTreasuryReportFromIndexer> | ReturnType<typeof emptyTreasuryReport>;
  /** fund 0=Treasury 1=Risk 2=Growth 3=Governance */
  treasuryByFund: Record<string, Record<string, string>>;
  poolProfitability: ReturnType<typeof computePoolProfitability>;
  riskPolicySummary: typeof RISK_POLICY_BY_CATEGORY;
  feeLanes: typeof FEE_LANES;
  arbitrageModelExample: ReturnType<typeof modelArbitrageRevenue>;
  apiPlans: typeof API_PLANS;
  apiMetricsDemo: ReturnType<typeof getApiRevenueMetricsDemo>;
  campaigns: LiquidityCampaign[];
  future: { poolListingRevenue: boolean; apiBilling: boolean };
};

function groupTreasuryByFund(
  events: Array<{ token?: string; amount?: string; fund?: string }>,
): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, bigint>> = {
    "0": {},
    "1": {},
    "2": {},
    "3": {},
  };
  for (const e of events) {
    if (!e.token || e.amount === undefined) continue;
    const f = e.fund ?? "0";
    if (!out[f]) out[f] = {};
    out[f][e.token] = (out[f][e.token] ?? 0n) + BigInt(e.amount);
  }
  const serial: Record<string, Record<string, string>> = {};
  for (const [fk, tv] of Object.entries(out)) {
    serial[fk] = {};
    for (const [tk, v] of Object.entries(tv)) {
      serial[fk][tk] = v.toString();
    }
  }
  return serial;
}

export async function buildEconomicsSnapshot(campaigns: LiquidityCampaign[]): Promise<EconomicsSnapshot> {
  const indexed = await readIndexedState();
  const swaps = indexed?.swaps ?? [];
  const treasuryEvents = indexed?.treasuryEvents ?? [];

  const treasuryReport = indexed
    ? buildTreasuryReportFromIndexer(treasuryEvents as { token?: string; amount?: string; fund?: string }[])
    : emptyTreasuryReport("No hay snapshot del indexer (apps/indexer/data/indexed-state.json o DATABASE_URL).");

  const pools =
    indexed?.pools.map((p) => {
      const feeRaw = p.feeTotalBps;
      const riskRaw = p.riskCategory;
      return {
        address: String(p.address ?? ""),
        id: String(p.id ?? ""),
        reserve0: String(p.reserve0 ?? "0"),
        reserve1: String(p.reserve1 ?? "0"),
        feeTotalBps: typeof feeRaw === "number" ? feeRaw : Number(feeRaw ?? 10),
        riskCategory: typeof riskRaw === "number" ? riskRaw : Number(riskRaw ?? 0),
      };
    }) ?? [];

  const poolProfitability = computePoolProfitability({
    pools: pools.map((p) => ({
      ...p,
      feeTotalBps: Number.isFinite(p.feeTotalBps) ? p.feeTotalBps : 10,
      riskCategory: Number.isFinite(p.riskCategory) ? p.riskCategory : 0,
    })),
    swaps: swaps as Array<{ pool?: string; amountIn?: string }>,
    treasuryEvents: treasuryEvents as Array<{ payer?: string; amount?: string }>,
    campaigns,
    maintenancePerPool: 0n,
  });

  const arbExample = modelArbitrageRevenue({
    grossProfit: 1_000_000n,
    gasCostEstimate: 0n,
    tier: "retail",
    arbitrageProfitShareBps: 500,
  });

  return {
    generatedAt: new Date().toISOString(),
    disclaimer:
      "ReserveX no promete APY ni ingresos. Las cifras indexer son atómicas por token; rentabilidades son modelos. Política objetivo de arbitraje ≠ bytecode actual (ver docs/ARBITRAGE_REVENUE.md).",
    indexer: {
      present: Boolean(indexed),
      chainId: indexed?.chainId,
      indexedAt: indexed?.indexedAt,
      swapsCount: swaps.length,
      treasuryEventsCount: treasuryEvents.length,
    },
    treasuryReport,
    treasuryByFund: groupTreasuryByFund(treasuryEvents as { token?: string; amount?: string; fund?: string }[]),
    poolProfitability,
    riskPolicySummary: RISK_POLICY_BY_CATEGORY,
    feeLanes: FEE_LANES,
    arbitrageModelExample: arbExample,
    apiPlans: API_PLANS,
    apiMetricsDemo: getApiRevenueMetricsDemo(),
    campaigns,
    future: { poolListingRevenue: true, apiBilling: true },
  };
}
