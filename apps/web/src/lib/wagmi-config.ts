"use client";

import { getDefaultConfig } from "@rainbow-me/rainbowkit";
import { defineChain, type Chain } from "viem";
import { base, hardhat } from "wagmi/chains";

const isProd = process.env.NODE_ENV === "production";
const wc = process.env.NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID?.trim() || "";

/** L2 ReserveX vía Polygon CDK (Kurtosis). Símbolo RXG en wallet; gas nativo real = token configurado en el rollup — ver docs/RXG_NATIVE_GAS.md */
function reservexCdkChain(): Chain | null {
  const rpc = process.env.NEXT_PUBLIC_RESERVEX_CDK_RPC_URL?.trim();
  const idRaw = process.env.NEXT_PUBLIC_RESERVEX_CDK_CHAIN_ID?.trim();
  if (!rpc || !idRaw) return null;
  const id = Number(idRaw);
  if (!Number.isFinite(id) || id <= 0) return null;
  return defineChain({
    id,
    name: "ReserveX Chain Devnet",
    nativeCurrency: { name: "ReserveX Gas", symbol: "RXG", decimals: 18 },
    rpcUrls: { default: { http: [rpc] } },
  });
}

const cdk = reservexCdkChain();
const devChains = cdk ? ([cdk, hardhat, base] as const) : ([hardhat, base] as const);

/**
 * Producción: Base o CDK si definís RPC+chainId públicos.
 * Desarrollo: ReserveX CDK (env) + Hardhat + Base.
 */
export const wagmiConfig = getDefaultConfig({
  appName: "ReserveX",
  projectId: wc || "00000000000000000000000000000000",
  chains: (isProd ? (cdk ? ([cdk, base] as const) : ([base] as const)) : devChains) as unknown as readonly [
    Chain,
    ...Chain[],
  ],
  ssr: true,
});
