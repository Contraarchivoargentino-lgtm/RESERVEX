import { ethers } from "hardhat";
import { readLocalDeployment, tokenBySymbol } from "./lib/local-deployment";

async function main() {
  const [signer] = await ethers.getSigners();
  const deployment = readLocalDeployment();
  const from = tokenBySymbol(deployment, process.env.FROM ?? "mUSDC");
  const to = tokenBySymbol(deployment, process.env.TO ?? "mUSDT");
  const amountHuman = process.env.AMOUNT ?? "1000";
  const amountIn = ethers.parseUnits(amountHuman, from.decimals);
  const path = [from.address, to.address];

  const tokenIn = await ethers.getContractAt("MockERC20", from.address);
  const tokenOut = await ethers.getContractAt("MockERC20", to.address);
  const router = await ethers.getContractAt("ReserveXRouter", deployment.contracts.router);
  await (await tokenIn.mint(signer.address, amountIn)).wait();

  const quoted = await router.getAmountsOut(amountIn, path);
  console.log(`Quote ${amountHuman} ${from.symbol} -> ${ethers.formatUnits(quoted[1], to.decimals)} ${to.symbol}`);

  const before = await tokenOut.balanceOf(signer.address);
  await (await tokenIn.approve(deployment.contracts.router, amountIn)).wait();
  await (await router.swapExactTokensForTokens(amountIn, 0, path, signer.address, Math.floor(Date.now() / 1000) + 600)).wait();
  const after = await tokenOut.balanceOf(signer.address);
  console.log(`Received ${ethers.formatUnits(after - before, to.decimals)} ${to.symbol}`);
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

