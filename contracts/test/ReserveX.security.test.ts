import { expect } from "chai";
import { ethers } from "hardhat";
import {
  ReserveXFactory,
  ReserveXPool,
  ReserveXTreasury,
  ReserveXFeeManager,
  ReserveXRiskManager,
  ReserveXRouter,
  ReserveXArbitrageExecutor,
  MockERC20,
} from "../typechain-types";

async function deploySystem(admin: Awaited<ReturnType<typeof ethers.getSigners>>[0]) {
  const Fee = await ethers.getContractFactory("ReserveXFeeManager");
  const fee = (await Fee.deploy(admin.address)) as unknown as ReserveXFeeManager;
  const Risk = await ethers.getContractFactory("ReserveXRiskManager");
  const risk = (await Risk.deploy(admin.address)) as unknown as ReserveXRiskManager;
  const Treasury = await ethers.getContractFactory("ReserveXTreasury");
  const treasury = (await Treasury.deploy(admin.address)) as unknown as ReserveXTreasury;
  const Factory = await ethers.getContractFactory("ReserveXFactory");
  const factory = (await Factory.deploy(
    admin.address,
    await fee.getAddress(),
    await risk.getAddress(),
    await treasury.getAddress(),
  )) as unknown as ReserveXFactory;
  const Router = await ethers.getContractFactory("ReserveXRouter");
  const router = (await Router.deploy(await factory.getAddress())) as unknown as ReserveXRouter;
  const Arb = await ethers.getContractFactory("ReserveXArbitrageExecutor");
  const arb = (await Arb.deploy(await fee.getAddress(), await treasury.getAddress())) as unknown as ReserveXArbitrageExecutor;
  return { fee, risk, treasury, factory, router, arb };
}

async function deployMockToken(
  admin: Awaited<ReturnType<typeof ethers.getSigners>>[0],
  name: string,
  symbol: string,
  decimals: number,
) {
  const Tok = await ethers.getContractFactory("MockERC20");
  return (await Tok.deploy(admin.address, name, symbol, decimals, true)) as unknown as MockERC20;
}

async function setupPool(
  admin: Awaited<ReturnType<typeof ethers.getSigners>>[0],
  factory: ReserveXFactory,
  risk: ReserveXRiskManager,
  tokenA: MockERC20,
  tokenB: MockERC20,
) {
  const tA = await tokenA.getAddress();
  const tB = await tokenB.getAddress();
  await factory.createPool(tA, tB);
  const poolAddr = await factory.getPool(tA, tB);
  const pool = (await ethers.getContractAt("ReserveXPool", poolAddr)) as unknown as ReserveXPool;
  await risk.setTokenAllowed(tA, true);
  await risk.setTokenAllowed(tB, true);
  await risk.setPoolRiskCategory(poolAddr, 0);
  await risk.setMaxSwapAmount(poolAddr, ethers.MaxUint256);
  return pool;
}

describe("ReserveX security hardening", function () {
  it("treasury: withdraw a address(0) revierte", async function () {
    const [admin] = await ethers.getSigners();
    const { treasury } = await deploySystem(admin);
    const tok = await deployMockToken(admin, "T", "T", 18);
    await tok.mint(admin.address, 1000n);
    await tok.approve(await treasury.getAddress(), 1000n);
    await treasury.receiveFee(await tok.getAddress(), 1000n, 0);
    await expect(
      treasury.withdraw(await tok.getAddress(), 1n, 0, ethers.ZeroAddress),
    ).to.be.revertedWithCustomError(treasury, "ZeroAddress");
  });

  it("treasury: receiveFee token address(0) revierte", async function () {
    const [admin] = await ethers.getSigners();
    const { treasury } = await deploySystem(admin);
    await expect(treasury.receiveFee(ethers.ZeroAddress, 1n, 0)).to.be.revertedWithCustomError(treasury, "ZeroAddress");
  });

  it("router: swap con amountIn 0 revierte", async function () {
    const [admin, bob] = await ethers.getSigners();
    const { factory, router, risk } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "mUSDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "mUSDT", "mUSDT", 6);
    await setupPool(admin, factory, risk, musdc, musdt);
    const path = [await musdc.getAddress(), await musdt.getAddress()];
    await expect(
      router.connect(bob).swapExactTokensForTokens(0n, 0n, path, bob.address, (await ethers.provider.getBlock("latest"))!.timestamp + 600),
    ).to.be.revertedWithCustomError(router, "ZeroAmount");
  });

  it("router: swap con destinatario address(0) revierte", async function () {
    const [admin, bob] = await ethers.getSigners();
    const { factory, router, risk } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "mUSDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "mUSDT", "mUSDT", 6);
    await setupPool(admin, factory, risk, musdc, musdt);
    const path = [await musdc.getAddress(), await musdt.getAddress()];
    await musdc.mint(bob.address, 1000n * 10n ** 6n);
    await musdc.connect(bob).approve(await router.getAddress(), 1000n * 10n ** 6n);
    await expect(
      router
        .connect(bob)
        .swapExactTokensForTokens(100n * 10n ** 6n, 0n, path, ethers.ZeroAddress, (await ethers.provider.getBlock("latest"))!.timestamp + 600),
    ).to.be.revertedWithCustomError(router, "ZeroAddress");
  });

  it("router: path repetido en tokens adyacentes revierte", async function () {
    const [admin] = await ethers.getSigners();
    const { factory, router } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "mUSDC", "mUSDC", 6);
    const path = [await musdc.getAddress(), await musdc.getAddress()];
    await expect(router.getAmountsOut(1n, path)).to.be.revertedWithCustomError(router, "InvalidPath");
  });

  it("pool: swap amountIn 0 revierte", async function () {
    const [admin, alice] = await ethers.getSigners();
    const { factory, risk } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "mUSDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "mUSDT", "mUSDT", 6);
    const pool = await setupPool(admin, factory, risk, musdc, musdt);
    await musdc.mint(alice.address, ethers.parseUnits("10000", 6));
    await musdt.mint(alice.address, ethers.parseUnits("10000", 6));
    await musdc.connect(alice).approve(await pool.getAddress(), ethers.MaxUint256);
    await musdt.connect(alice).approve(await pool.getAddress(), ethers.MaxUint256);
    await pool.connect(alice).addLiquidity(alice.address, ethers.parseUnits("1000", 6), ethers.parseUnits("1000", 6), 0, 0);
    await expect(
      pool.connect(alice).swapExactInput(await musdc.getAddress(), 0n, 0, alice.address, (await ethers.provider.getBlock("latest"))!.timestamp + 600),
    ).to.be.revertedWithCustomError(pool, "ZeroAmount");
  });

  it("fee manager: suma de BPS distinta de total revierte", async function () {
    const [admin] = await ethers.getSigners();
    const Fee = await ethers.getContractFactory("ReserveXFeeManager");
    const fee = (await Fee.deploy(admin.address)) as unknown as ReserveXFeeManager;
    await expect(
      fee.setGlobalFees({
        totalBps: 10,
        lpBps: 8,
        treasuryBps: 1,
        riskBps: 1,
        growthBps: 1,
      }),
    ).to.be.revertedWithCustomError(fee, "InvalidBps");
  });

  it("arbitrage: minProfit no alcanzado revierte", async function () {
    const [admin, trader] = await ethers.getSigners();
    const { risk, factory, arb } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "mUSDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "mUSDT", "mUSDT", 6);
    await musdc.mint(trader.address, ethers.parseUnits("100000", 6));

    const Pool = await ethers.getContractFactory("ReserveXPool");
    const tA = await musdc.getAddress();
    const tB = await musdt.getAddress();
    const t0 = tA < tB ? tA : tB;
    const t1 = tA < tB ? tB : tA;
    await factory.createPool(tA, tB);
    const factoryAddr = await factory.getAddress();
    const pMain = await factory.getPool(tA, tB);
    const pAlt = await Pool.deploy(t0, t1, factoryAddr);
    const pAltAddr = await pAlt.getAddress();
    await risk.setTokenAllowed(t0, true);
    await risk.setTokenAllowed(t1, true);
    await risk.setPoolRiskCategory(pMain, 0);
    await risk.setPoolRiskCategory(pAltAddr, 0);
    await risk.setMaxSwapAmount(pMain, ethers.MaxUint256);
    await risk.setMaxSwapAmount(pAltAddr, ethers.MaxUint256);

    const amt = ethers.parseUnits("50000", 6);
    await musdc.mint(admin.address, amt * 2n);
    await musdt.mint(admin.address, amt * 2n);
    await musdc.approve(pMain, ethers.MaxUint256);
    await musdt.approve(pMain, ethers.MaxUint256);
    const poolMain = (await ethers.getContractAt("ReserveXPool", pMain)) as unknown as ReserveXPool;
    await poolMain.addLiquidity(admin.address, amt, amt, 0, 0);
    await musdc.approve(pAltAddr, ethers.MaxUint256);
    await musdt.approve(pAltAddr, ethers.MaxUint256);
    await pAlt.addLiquidity(admin.address, amt, amt, 0, 0);

    const inAmt = ethers.parseUnits("500", 6);
    await musdc.connect(trader).approve(await arb.getAddress(), inAmt);
    await expect(
      arb.connect(trader).executeTwoPoolArbitrage(pAltAddr, pMain, await musdc.getAddress(), inAmt, ethers.MaxUint256, 500, (await ethers.provider.getBlock("latest"))!.timestamp + 600),
    ).to.be.revertedWithCustomError(arb, "Unprofitable");
  });

  it("arbitrage: segundo hop respeta maxSwapAmount del pool", async function () {
    const [admin, trader] = await ethers.getSigners();
    const { risk, factory, arb } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "mUSDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "mUSDT", "mUSDT", 6);
    await musdc.mint(trader.address, 10_000_000n * 10n ** 6n);
    await musdt.mint(trader.address, 10_000_000n * 10n ** 6n);

    const Pool = await ethers.getContractFactory("ReserveXPool");
    const tA = await musdc.getAddress();
    const tB = await musdt.getAddress();
    const t0 = tA < tB ? tA : tB;
    const t1 = tA < tB ? tB : tA;
    await factory.createPool(tA, tB);
    const factoryAddr = await factory.getAddress();
    const pCheap = await factory.getPool(tA, tB);
    const pRich = await Pool.deploy(t0, t1, factoryAddr);
    const pRichAddr = await pRich.getAddress();
    await risk.setTokenAllowed(t0, true);
    await risk.setTokenAllowed(t1, true);
    await risk.setPoolRiskCategory(pCheap, 0);
    await risk.setPoolRiskCategory(pRichAddr, 0);
    await risk.setMaxSwapAmount(pCheap, ethers.MaxUint256);
    await risk.setMaxSwapAmount(pRichAddr, ethers.MaxUint256);

    await musdc.mint(admin.address, 5_000_000n * 10n ** 6n);
    await musdt.mint(admin.address, 5_000_000n * 10n ** 6n);
    const poolCheap = (await ethers.getContractAt("ReserveXPool", pCheap)) as unknown as ReserveXPool;
    await musdc.connect(admin).approve(pCheap, ethers.MaxUint256);
    await musdt.connect(admin).approve(pCheap, ethers.MaxUint256);
    await poolCheap.connect(admin).addLiquidity(admin.address, 1_000_000n * 10n ** 6n, 1_000_000n * 10n ** 6n, 0, 0);
    await musdc.connect(admin).approve(pRichAddr, ethers.MaxUint256);
    await musdt.connect(admin).approve(pRichAddr, ethers.MaxUint256);
    await pRich.connect(admin).addLiquidity(admin.address, 500_000n * 10n ** 6n, 1_500_000n * 10n ** 6n, 0, 0);

    await risk.setMaxSwapAmount(pCheap, ethers.parseUnits("1", 6));
    const amountIn = 75_000n * 10n ** 6n;
    await musdc.connect(trader).approve(await arb.getAddress(), amountIn);
    await expect(
      arb.connect(trader).executeTwoPoolArbitrage(
        pRichAddr,
        pCheap,
        await musdc.getAddress(),
        amountIn,
        1n,
        500,
        (await ethers.provider.getBlock("latest"))!.timestamp + 600,
      ),
    ).to.be.reverted;
  });

  it("factory: solo owner crea pool en curated mode", async function () {
    const [admin, stranger] = await ethers.getSigners();
    const { factory } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "mUSDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "mUSDT", "mUSDT", 6);
    await expect(factory.connect(stranger).createPool(await musdc.getAddress(), await musdt.getAddress())).to.be.revertedWithCustomError(
      factory,
      "NotCurator",
    );
  });
});
