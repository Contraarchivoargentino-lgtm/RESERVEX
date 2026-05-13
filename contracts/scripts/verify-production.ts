/**
 * Verificación en explorer (Etherscan/Basescan compatible).
 * Uso: luego del deploy, con BASESCAN_API_KEY y deployments/baseMainnet.json presente.
 */
import fs from "node:fs";
import path from "node:path";
import { run } from "hardhat";

function repoRoot() {
  return path.resolve(__dirname, "..", "..");
}

type DeployJson = {
  contracts: {
    feeManager: string;
    riskManager: string;
    treasury: string;
    factory: string;
    router: string;
    arbitrageExecutor: string;
  };
  deployer: string;
};

async function main() {
  const slug = "baseMainnet.json";
  const p = path.join(repoRoot(), "deployments", slug);
  if (!fs.existsSync(p)) {
    throw new Error(`No existe ${p}. Ejecutá deploy:base-mainnet primero.`);
  }
  const d = JSON.parse(fs.readFileSync(p, "utf8")) as DeployJson;
  const o = d.deployer;

  const list: { name: string; address: string; args: unknown[] }[] = [
    { name: "ReserveXFeeManager", address: d.contracts.feeManager, args: [o] },
    { name: "ReserveXRiskManager", address: d.contracts.riskManager, args: [o] },
    { name: "ReserveXTreasury", address: d.contracts.treasury, args: [o] },
    {
      name: "ReserveXFactory",
      address: d.contracts.factory,
      args: [o, d.contracts.feeManager, d.contracts.riskManager, d.contracts.treasury],
    },
    { name: "ReserveXRouter", address: d.contracts.router, args: [d.contracts.factory] },
    {
      name: "ReserveXArbitrageExecutor",
      address: d.contracts.arbitrageExecutor,
      args: [d.contracts.feeManager, d.contracts.treasury],
    },
  ];

  for (const item of list) {
    try {
      await run("verify:verify", {
        address: item.address,
        constructorArguments: item.args,
      });
      console.log("OK", item.name, item.address);
    } catch (e) {
      console.warn("Verify skip/fail", item.name, item.address, (e as Error).message?.slice(0, 120));
    }
  }
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
