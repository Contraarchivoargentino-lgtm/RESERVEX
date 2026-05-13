/**
 * Genera apps/web/src/generated/reservex-contract-abis.ts desde artifacts Hardhat.
 * Ejecutar tras `hardhat compile`. No incluye direcciones de deploy.
 */
import fs from "node:fs";
import path from "node:path";
import { artifacts } from "hardhat";

async function readAbi(name: string) {
  const art = await artifacts.readArtifact(name);
  return art.abi;
}

async function main() {
  const root = path.resolve(__dirname, "..", "..");
  const out = path.join(root, "apps", "web", "src", "generated", "reservex-contract-abis.ts");
  fs.mkdirSync(path.dirname(out), { recursive: true });

  const abis = {
    mockERC20: await readAbi("MockERC20"),
    reserveXFactory: await readAbi("ReserveXFactory"),
    reserveXPool: await readAbi("ReserveXPool"),
    reserveXRouter: await readAbi("ReserveXRouter"),
    reserveXTreasury: await readAbi("ReserveXTreasury"),
    reserveXArbitrageExecutor: await readAbi("ReserveXArbitrageExecutor"),
    reserveXRiskManager: await readAbi("ReserveXRiskManager"),
    reserveXFeeManager: await readAbi("ReserveXFeeManager"),
  };

  const generatedAt = new Date().toISOString();
  const src = `/* Autogenerado por contracts/scripts/export-abis.ts (${generatedAt}). No editar a mano. */
export const RESERVEX_CONTRACT_ABIS = ${JSON.stringify(abis, null, 2)} as const;
`;

  fs.writeFileSync(out, src);
  console.log("Escrito:", out);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
