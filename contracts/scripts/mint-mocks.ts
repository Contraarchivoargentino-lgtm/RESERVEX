import { ethers } from "hardhat";
import { readLocalDeployment } from "./lib/local-deployment";

async function main() {
  const [signer] = await ethers.getSigners();
  const deployment = readLocalDeployment();
  const amountHuman = process.env.AMOUNT ?? "100000";
  const recipient = process.env.RECIPIENT ?? signer.address;

  for (const token of Object.values(deployment.tokens)) {
    const erc20 = await ethers.getContractAt("MockERC20", token.address);
    const amount = ethers.parseUnits(amountHuman, token.decimals);
    await (await erc20.mint(recipient, amount)).wait();
    console.log(`Minted ${amountHuman} ${token.symbol} to ${recipient}`);
  }
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});

