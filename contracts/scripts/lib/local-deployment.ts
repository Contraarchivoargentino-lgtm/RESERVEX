import fs from "node:fs";
import path from "node:path";
import { network } from "hardhat";

export type DeploymentJson = {
  chainId: number;
  contracts: {
    factory: string;
    router: string;
    treasury: string;
    riskManager: string;
    feeManager: string;
    arbitrageExecutor: string;
  };
  tokens: Record<string, { address: string; decimals: number; symbol: string }>;
  pools: Record<string, { address: string; token0: string; token1: string; riskCategory: number }>;
};

export function repoRoot() {
  return path.resolve(__dirname, "..", "..", "..");
}

export function readLocalDeployment(): DeploymentJson {
  const deploymentName = process.env.RESERVEX_DEPLOYMENT ?? (network.name === "hardhat" ? "localhost" : network.name);
  const file = path.join(repoRoot(), "deployments", `${deploymentName}.json`);
  if (!fs.existsSync(file)) {
    throw new Error("No existe deployments/localhost.json. Ejecutá primero: cd contracts && npm run deploy:local");
  }
  return JSON.parse(fs.readFileSync(file, "utf8")) as DeploymentJson;
}

export function tokenBySymbol(deployment: DeploymentJson, symbol: string) {
  const token = deployment.tokens[symbol];
  if (!token) throw new Error(`Token no encontrado en deployment: ${symbol}`);
  return token;
}

