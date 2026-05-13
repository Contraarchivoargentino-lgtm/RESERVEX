import { ethers } from "hardhat";
import { readLocalDeployment, tokenBySymbol } from "./lib/local-deployment";

const SEEDS = [
  ["mUSDC-mUSDT", "mUSDC", "mUSDT", "100000", "100000"],
  ["mUSDC-mDAI", "mUSDC", "mDAI", "100000", "100000"],
  ["mUSDT-mDAI", "mUSDT", "mDAI", "75000", "75000"],
  ["mWETH-mUSDC", "mWETH", "mUSDC", "100", "300000"],
] as const;

async function main() {
  const [signer] = await ethers.getSigners();
  const deployment = readLocalDeployment();

  for (const [poolId, symbolA, symbolB, amountAHuman, amountBHuman] of SEEDS) {
    const poolInfo = deployment.pools[poolId];
    if (!poolInfo) {
      console.log(`Pool ${poolId} no está en deployment; ejecutá deploy:local otra vez para exportar pools.`);
      continue;
    }

    const tokenAInfo = tokenBySymbol(deployment, symbolA);
    const tokenBInfo = tokenBySymbol(deployment, symbolB);
    const tokenA = await ethers.getContractAt("MockERC20", tokenAInfo.address);
    const tokenB = await ethers.getContractAt("MockERC20", tokenBInfo.address);
    const pool = await ethers.getContractAt("ReserveXPool", poolInfo.address);
    const token0 = (await pool.token0()).toLowerCase();
    const amountA = ethers.parseUnits(amountAHuman, tokenAInfo.decimals);
    const amountB = ethers.parseUnits(amountBHuman, tokenBInfo.decimals);
    const amount0 = token0 === tokenAInfo.address.toLowerCase() ? amountA : amountB;
    const amount1 = token0 === tokenAInfo.address.toLowerCase() ? amountB : amountA;

    await (await tokenA.mint(signer.address, amountA)).wait();
    await (await tokenB.mint(signer.address, amountB)).wait();
    await (await tokenA.approve(poolInfo.address, ethers.MaxUint256)).wait();
    await (await tokenB.approve(poolInfo.address, ethers.MaxUint256)).wait();
    await (await pool.addLiquidity(signer.address, amount0, amount1, 0, 0)).wait();
    console.log(`Seeded ${poolId}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

