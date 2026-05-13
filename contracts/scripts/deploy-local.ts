import fs from "node:fs";
import path from "node:path";
import { artifacts, ethers, network } from "hardhat";
import { writeJsonAtomic } from "./lib/atomic-write-json";
import { writeWebDeploymentExports } from "./lib/write-web-deployment-exports";

type TokenSpec = {
  key: "mUSDC" | "mUSDT" | "mDAI" | "mWETH";
  name: string;
  symbol: string;
  decimals: number;
  mintHuman: string;
};

type PoolSeed = {
  id: string;
  tokenA: TokenSpec["key"];
  tokenB: TokenSpec["key"];
  amountAHuman: string;
  amountBHuman: string;
  riskCategory: number;
};

const TOKEN_SPECS: TokenSpec[] = [
  { key: "mUSDC", name: "Mock USDC", symbol: "mUSDC", decimals: 6, mintHuman: "10000000" },
  { key: "mUSDT", name: "Mock USDT", symbol: "mUSDT", decimals: 6, mintHuman: "10000000" },
  { key: "mDAI", name: "Mock DAI", symbol: "mDAI", decimals: 18, mintHuman: "10000000" },
  { key: "mWETH", name: "Mock WETH", symbol: "mWETH", decimals: 18, mintHuman: "5000" },
];

const POOL_SEEDS: PoolSeed[] = [
  { id: "mUSDC-mUSDT", tokenA: "mUSDC", tokenB: "mUSDT", amountAHuman: "1000000", amountBHuman: "1000000", riskCategory: 0 },
  { id: "mUSDC-mDAI", tokenA: "mUSDC", tokenB: "mDAI", amountAHuman: "1000000", amountBHuman: "1000000", riskCategory: 0 },
  { id: "mUSDT-mDAI", tokenA: "mUSDT", tokenB: "mDAI", amountAHuman: "750000", amountBHuman: "750000", riskCategory: 0 },
  { id: "mWETH-mUSDC", tokenA: "mWETH", tokenB: "mUSDC", amountAHuman: "1000", amountBHuman: "3000000", riskCategory: 1 },
];

async function readAbi(contractName: string) {
  const artifact = await artifacts.readArtifact(contractName);
  return artifact.abi;
}

function repoRoot() {
  return path.resolve(__dirname, "..", "..");
}

function ensureDir(dir: string) {
  fs.mkdirSync(dir, { recursive: true });
}

async function writeDeploymentFiles(deployment: unknown) {
  const root = repoRoot();
  const deploymentsDir = path.join(root, "deployments");
  ensureDir(deploymentsDir);

  const networkSlug = network.name === "hardhat" ? "localhost" : network.name;
  const jsonPath = path.join(deploymentsDir, `${networkSlug}.json`);
  writeJsonAtomic(jsonPath, deployment, { backup: true });

  writeWebDeploymentExports(root);

  console.log(`Deployment JSON: ${jsonPath}`);
  console.log("Frontend: apps/web/src/generated/reservex-deployment-*.ts + reservex-local.ts (shim)");
}

async function addLiquidityWithHumanAmounts(
  poolAddress: string,
  tokenA: Awaited<ReturnType<typeof ethers.getContractAt>>,
  tokenB: Awaited<ReturnType<typeof ethers.getContractAt>>,
  amountAHuman: string,
  amountBHuman: string,
  deployerAddress: string,
) {
  const pool = await ethers.getContractAt("ReserveXPool", poolAddress);
  const token0 = await pool.token0();
  const tokenAAddress = await tokenA.getAddress();
  const tokenBAddress = await tokenB.getAddress();
  const amountA = ethers.parseUnits(amountAHuman, await tokenA.decimals());
  const amountB = ethers.parseUnits(amountBHuman, await tokenB.decimals());
  const amount0 = token0.toLowerCase() === tokenAAddress.toLowerCase() ? amountA : amountB;
  const amount1 = token0.toLowerCase() === tokenAAddress.toLowerCase() ? amountB : amountA;

  await (await tokenA.approve(poolAddress, ethers.MaxUint256)).wait();
  await (await tokenB.approve(poolAddress, ethers.MaxUint256)).wait();
  await (await pool.addLiquidity(deployerAddress, amount0, amount1, 0, 0)).wait();
}

function assertExpectedChainId(chainId: bigint) {
  const expect = process.env.RESERVEX_EXPECT_CHAIN_ID?.trim();
  if (!expect) return;
  if (String(chainId) !== expect) {
    throw new Error(`chainId desde RPC (${chainId}) != RESERVEX_EXPECT_CHAIN_ID (${expect})`);
  }
}

async function main() {
  const net = await ethers.provider.getNetwork();
  assertExpectedChainId(net.chainId);

  const [deployer] = await ethers.getSigners();
  if (!deployer) {
    throw new Error(
      "No hay signer: definí DEPLOYER_PRIVATE_KEY o PRIVATE_KEY en contracts/.env (localhost y reservexCdk).",
    );
  }
  console.log("Deployer:", deployer.address);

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

  const Mock = await ethers.getContractFactory("MockERC20");
  const tokens: Record<TokenSpec["key"], Awaited<ReturnType<typeof ethers.getContractAt>>> = {} as Record<
    TokenSpec["key"],
    Awaited<ReturnType<typeof ethers.getContractAt>>
  >;

  for (const spec of TOKEN_SPECS) {
    const token = await Mock.deploy(deployer.address, spec.name, spec.symbol, spec.decimals, true);
    await token.waitForDeployment();
    const tokenAddress = await token.getAddress();
    const typed = await ethers.getContractAt("MockERC20", tokenAddress);
    await (await typed.mint(deployer.address, ethers.parseUnits(spec.mintHuman, spec.decimals))).wait();
    await (await risk.setTokenAllowed(tokenAddress, true)).wait();
    tokens[spec.key] = typed;
  }

  const pools: Record<string, { address: string; token0: string; token1: string; riskCategory: number }> = {};
  const feeClassStableCore = 0;
  const feeClassBlueChip = 1;

  for (const seed of POOL_SEEDS) {
    const tokenA = tokens[seed.tokenA];
    const tokenB = tokens[seed.tokenB];
    const tokenAAddress = await tokenA.getAddress();
    const tokenBAddress = await tokenB.getAddress();
    await (await factory.createPool(tokenAAddress, tokenBAddress)).wait();
    const poolAddress = await factory.getPool(tokenAAddress, tokenBAddress);
    const pool = await ethers.getContractAt("ReserveXPool", poolAddress);

    await (await risk.setPoolRiskCategory(poolAddress, seed.riskCategory)).wait();
    await (await risk.setMaxSwapAmount(poolAddress, ethers.MaxUint256)).wait();
    await (await fee.setPoolClass(poolAddress, seed.riskCategory === 0 ? feeClassStableCore : feeClassBlueChip)).wait();

    await addLiquidityWithHumanAmounts(poolAddress, tokenA, tokenB, seed.amountAHuman, seed.amountBHuman, deployer.address);

    pools[seed.id] = {
      address: poolAddress,
      token0: await pool.token0(),
      token1: await pool.token1(),
      riskCategory: seed.riskCategory,
    };
  }

  const deployment = {
    schemaVersion: 1,
    network: network.name,
    chainId: Number((await ethers.provider.getNetwork()).chainId),
    deployer: deployer.address,
    contracts: {
      feeManager: await fee.getAddress(),
      riskManager: await risk.getAddress(),
      treasury: await treasury.getAddress(),
      factory: await factory.getAddress(),
      router: await router.getAddress(),
      arbitrageExecutor: await arb.getAddress(),
    },
    tokens: {
      mUSDC: { address: await tokens.mUSDC.getAddress(), decimals: 6, symbol: "mUSDC" },
      mUSDT: { address: await tokens.mUSDT.getAddress(), decimals: 6, symbol: "mUSDT" },
      mDAI: { address: await tokens.mDAI.getAddress(), decimals: 18, symbol: "mDAI" },
      mWETH: { address: await tokens.mWETH.getAddress(), decimals: 18, symbol: "mWETH" },
    },
    pools,
    seededLiquidity: POOL_SEEDS,
  };

  await writeDeploymentFiles(deployment);
  console.log(JSON.stringify(deployment, null, 2));
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
