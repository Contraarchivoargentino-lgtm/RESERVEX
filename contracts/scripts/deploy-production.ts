/**
 * Deploy solo del core ReserveX para mainnet / producción.
 * No despliega MockERC20 ni crea pools automáticamente.
 * Escribe deployments/baseMainnet.json y NO modifica reservex-local.ts (desarrollo local).
 */
import fs from "node:fs";
import path from "node:path";
import { ethers, network } from "hardhat";
import { writeJsonAtomic } from "./lib/atomic-write-json";

function repoRoot() {
  return path.resolve(__dirname, "..", "..");
}

async function main() {
  const chainId = Number((await ethers.provider.getNetwork()).chainId);
  if (chainId === 31337 || network.name === "hardhat") {
    throw new Error("Usá deploy-production solo en red real (p. ej. base). Ahora mismo es entorno local.");
  }

  const [deployer] = await ethers.getSigners();
  console.log("Deployer:", deployer.address, "network:", network.name, "chainId:", chainId);

  const Fee = await ethers.getContractFactory("ReserveXFeeManager");
  const fee = await Fee.deploy(deployer.address);
  await fee.waitForDeployment();

  const Risk = await ethers.getContractFactory("ReserveXRiskManager");
  const risk = await Risk.deploy(deployer.address);
  await risk.waitForDeployment();

  const Treasury = await ethers.getContractFactory("ReserveXTreasury");
  const treasury = await Treasury.deploy(deployer.address);
  await treasury.waitForDeployment();

  const Factory = await ethers.getContractFactory("ReserveXFactory");
  const factory = await Factory.deploy(deployer.address, await fee.getAddress(), await risk.getAddress(), await treasury.getAddress());
  await factory.waitForDeployment();

  const Router = await ethers.getContractFactory("ReserveXRouter");
  const router = await Router.deploy(await factory.getAddress());
  await router.waitForDeployment();

  const Arb = await ethers.getContractFactory("ReserveXArbitrageExecutor");
  const arb = await Arb.deploy(await fee.getAddress(), await treasury.getAddress());
  await arb.waitForDeployment();

  const deployment = {
    schemaVersion: 2,
    flavor: "production-core-only",
    network: network.name,
    chainId,
    deployer: deployer.address,
    contracts: {
      feeManager: await fee.getAddress(),
      riskManager: await risk.getAddress(),
      treasury: await treasury.getAddress(),
      factory: await factory.getAddress(),
      router: await router.getAddress(),
      arbitrageExecutor: await arb.getAddress(),
    },
    tokens: {} as Record<string, { address: string; decimals: number; symbol: string }>,
    pools: {} as Record<string, { address: string; token0: string; token1: string; riskCategory: number }>,
    seededLiquidity: [] as unknown[],
    notes:
      "Sin tokens mock. Whitelist + createPool + addLiquidity con ERC20 reales en scripts aparte o manualmente con wallet multisig.",
  };

  const slug = network.name === "base" ? "baseMainnet" : `${network.name}Mainnet`;
  const jsonPath = path.join(repoRoot(), "deployments", `${slug}.json`);
  fs.mkdirSync(path.dirname(jsonPath), { recursive: true });
  writeJsonAtomic(jsonPath, deployment, { backup: true });
  console.log("Escrito:", jsonPath);
  console.log("\nSiguiente: whitelist tokens en RiskManager, createPool, addLiquidity, verify, transferir ownership a multisig.");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
