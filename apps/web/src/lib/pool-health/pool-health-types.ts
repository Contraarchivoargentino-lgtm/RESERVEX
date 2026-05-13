import type { DataSourceKind } from "@/lib/data-source";

/** Estado operativo visible para operadores. */
export type PoolHealthLabel =
  | "Healthy"
  | "Strategic"
  | "Underused"
  | "Imbalanced"
  | "HighRisk"
  | "DeprecateCandidate"
  | "Unknown";

export type PoolHealthFieldSource = {
  field: string;
  kind: DataSourceKind;
  note?: string;
};

/** Entrada normalizada para el motor de score (sin RPC directo). */
export type PoolHealthInput = {
  poolId: string;
  poolAddress: string;
  token0Symbol: string;
  token1Symbol: string;
  token0Decimals: number;
  token1Decimals: number;
  reserve0: bigint;
  reserve1: bigint;
  feeTotalBps: number;
  riskCategory: number;
  paused: boolean;
  maxSwapAmount: bigint;
  swapCountIndexed: number;
  hasIndexerSwapData: boolean;
};

export type PoolHealthBreakdown = {
  imbalanceRatio: number;
  depthScore: number;
  volumeScore: number;
  riskPenalty: number;
  pausePenalty: number;
  notes: string[];
};

export type PoolHealthResult = {
  poolId: string;
  poolAddress: string;
  label: PoolHealthLabel;
  score: number;
  breakdown: PoolHealthBreakdown;
  recommendation: string;
  criteria: string[];
  fieldSources: PoolHealthFieldSource[];
  riskSnapshot: {
    paused: boolean;
    maxSwapAmount: string;
    riskCategory: number;
  };
  feeTotalBps: number;
  reserve0: string;
  reserve1: string;
  token0Symbol: string;
  token1Symbol: string;
  token0Decimals: number;
  token1Decimals: number;
};
