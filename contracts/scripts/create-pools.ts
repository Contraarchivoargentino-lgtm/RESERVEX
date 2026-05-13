import { ethers } from "hardhat";
import { readLocalDeployment, tokenBySymbol } from "./lib/local-deployment";

const PAIRS: Array<[string, string]> = [
  ["mUSDC", "mUSDT"],
  ["mUSDC", "mDAI"],
  ["mUSDT", "mDAI"],
  ["mWETH", "mUSDC"],
];

async function main() {
  const deployment = readLocalDeployment();
  const factory = await ethers.getContractAt("ReserveXFactory", deployment.contracts.factory);

  for (const [a, b] of PAIRS) {
    const tokenA = tokenBySymbol(deployment, a);
    const tokenB = tokenBySymbol(deployment, b);
    const existing = await factory.getPool(tokenA.address, tokenB.address);
    if (existing !== ethers.ZeroAddress) {
      console.log(`Pool ${a}/${b} ya existe: ${existing}`);
      continue;
    }
    const tx = await factory.createPool(tokenA.address, tokenB.address);
    await tx.wait();
    console.log(`Pool ${a}/${b} creado: ${await factory.getPool(tokenA.address, tokenB.address)}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

