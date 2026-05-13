import { ethers } from "hardhat";
import { readLocalDeployment, tokenBySymbol } from "./lib/local-deployment";

async function main() {
  const [signer] = await ethers.getSigners();
  const deployment = readLocalDeployment();
  const basePool = deployment.pools["mUSDC-mUSDT"];
  if (!basePool) throw new Error("Falta pool mUSDC-mUSDT en deployment.");

  const musdc = tokenBySymbol(deployment, "mUSDC");
  const musdt = tokenBySymbol(deployment, "mUSDT");
  const Pool = await ethers.getContractFactory("ReserveXPool");
  const token0 = musdc.address.toLowerCase() < musdt.address.toLowerCase() ? musdc.address : musdt.address;
  const token1 = token0 === musdc.address ? musdt.address : musdc.address;
  const skewedPool = await Pool.deploy(token0, token1, deployment.contracts.factory);
  await skewedPool.waitForDeployment();
  const skewedPoolAddress = await skewedPool.getAddress();

  const risk = await ethers.getContractAt("ReserveXRiskManager", deployment.contracts.riskManager);
  await (await risk.setPoolRiskCategory(skewedPoolAddress, 0)).wait();
  await (await risk.setMaxSwapAmount(skewedPoolAddress, ethers.MaxUint256)).wait();

  const usdc = await ethers.getContractAt("MockERC20", musdc.address);
  const usdt = await ethers.getContractAt("MockERC20", musdt.address);
  const amountUsdc = ethers.parseUnits("500000", musdc.decimals);
  const amountUsdt = ethers.parseUnits("1500000", musdt.decimals);
  await (await usdc.mint(signer.address, amountUsdc)).wait();
  await (await usdt.mint(signer.address, amountUsdt)).wait();
  await (await usdc.approve(skewedPoolAddress, ethers.MaxUint256)).wait();
  await (await usdt.approve(skewedPoolAddress, ethers.MaxUint256)).wait();
  const amount0 = token0.toLowerCase() === musdc.address.toLowerCase() ? amountUsdc : amountUsdt;
  const amount1 = token0.toLowerCase() === musdc.address.toLowerCase() ? amountUsdt : amountUsdc;
  await (await skewedPool.addLiquidity(signer.address, amount0, amount1, 0, 0)).wait();

  const arb = await ethers.getContractAt("ReserveXArbitrageExecutor", deployment.contracts.arbitrageExecutor);
  const amountIn = ethers.parseUnits("75000", musdc.decimals);
  const [amountFinal, profit] = await arb.simulateTwoPoolArbitrage(skewedPoolAddress, basePool.address, musdc.address, amountIn);
  console.log(`Sim final=${ethers.formatUnits(amountFinal, musdc.decimals)} profit=${ethers.formatUnits(profit, musdc.decimals)} mUSDC`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

