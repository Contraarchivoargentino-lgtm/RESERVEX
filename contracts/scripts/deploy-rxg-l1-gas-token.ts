import { ethers, network } from "hardhat";

/**
 * Despliega RXGGasTokenL1 en la red L1 configurada (`reservexCdkL1`).
 * Después: copiá la dirección en `chain/cdk/params-native-gas-predeployed.yml` → `gas_token_address`
 * y levantá el enclave con RESERVEX_CDK_PARAMS_FILE=...
 */
async function main() {
  if (!process.env.RESERVEX_CDK_L1_RPC_URL?.trim()) {
    throw new Error("Definí RESERVEX_CDK_L1_RPC_URL (y opcionalmente RESERVEX_CDK_L1_CHAIN_ID).");
  }

  const [deployer] = await ethers.getSigners();
  const Factory = await ethers.getContractFactory("RXGGasTokenL1");
  const token = await Factory.deploy(deployer.address);
  await token.waitForDeployment();
  const addr = await token.getAddress();
  const chainId = Number((await ethers.provider.getNetwork()).chainId);
  console.log("RXGGasTokenL1:", addr, "network:", network.name, "chainId:", chainId);
  console.log("Pegá esta dirección en chain/cdk/params-native-gas-predeployed.yml (gas_token_address).");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
