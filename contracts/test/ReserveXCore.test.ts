import { expect } from "chai";
import { ethers } from "hardhat";
import { ReserveXFactory, ReserveXPool, ReserveXTreasury, ReserveXFeeManager, ReserveXRiskManager, ReserveXRouter, ReserveXArbitrageExecutor, MockERC20 } from "../typechain-types";

async function deploySystem(admin: Awaited<ReturnType<typeof ethers.getSigners>>[0]) {
  const Fee = await ethers.getContractFactory("ReserveXFeeManager");
  const fee = (await Fee.deploy(admin.address)) as unknown as ReserveXFeeManager;
  const Risk = await ethers.getContractFactory("ReserveXRiskManager");
  const risk = (await Risk.deploy(admin.address)) as unknown as ReserveXRiskManager;
  const Treasury = await ethers.getContractFactory("ReserveXTreasury");
  const treasury = (await Treasury.deploy(admin.address)) as unknown as ReserveXTreasury;
  const Factory = await ethers.getContractFactory("ReserveXFactory");
  const factory = (await Factory.deploy(admin.address, await fee.getAddress(), await risk.getAddress(), await treasury.getAddress())) as unknown as ReserveXFactory;
  const Router = await ethers.getContractFactory("ReserveXRouter");
  const router = (await Router.deploy(await factory.getAddress())) as unknown as ReserveXRouter;
  const Arb = await ethers.getContractFactory("ReserveXArbitrageExecutor");
  const arb = (await Arb.deploy(await fee.getAddress(), await treasury.getAddress())) as unknown as ReserveXArbitrageExecutor;
  return { fee, risk, treasury, factory, router, arb };
}

async function deployMockToken(admin: Awaited<ReturnType<typeof ethers.getSigners>>[0], name: string, symbol: string, decimals: number) {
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

async function deployExtraPool(factoryAddr: string, tokenA: MockERC20, tokenB: MockERC20, risk: ReserveXRiskManager) {
  const tA = await tokenA.getAddress();
  const tB = await tokenB.getAddress();
  const t0s = tA < tB ? tA : tB;
  const t1s = tA < tB ? tB : tA;
  const Pool = await ethers.getContractFactory("ReserveXPool");
  const pool = (await Pool.deploy(t0s, t1s, factoryAddr)) as unknown as ReserveXPool;
  const p = await pool.getAddress();
  await risk.setTokenAllowed(t0s, true);
  await risk.setTokenAllowed(t1s, true);
  await risk.setPoolRiskCategory(p, 0);
  await risk.setMaxSwapAmount(p, ethers.MaxUint256);
  return pool;
}

async function addLiquidityWithAmounts(
  pool: ReserveXPool,
  user: Awaited<ReturnType<typeof ethers.getSigners>>[0],
  tokenA: MockERC20,
  tokenB: MockERC20,
  amtA: bigint,
  amtB: bigint,
) {
  const t0 = await pool.token0();
  const aA = await tokenA.getAddress();
  const amount0 = t0 === aA ? amtA : amtB;
  const amount1 = t0 === aA ? amtB : amtA;
  await tokenA.connect(user).approve(await pool.getAddress(), ethers.MaxUint256);
  await tokenB.connect(user).approve(await pool.getAddress(), ethers.MaxUint256);
  await pool.connect(user).addLiquidity(user.address, amount0, amount1, 0, 0);
}

describe("ReserveX core", function () {
  it("crea pool, liquidez, swap y acredita tesorería", async function () {
    const [admin, alice] = await ethers.getSigners();
    const { fee, risk, treasury, factory, router } = await deploySystem(admin);

    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);
    await musdc.mint(alice.address, 1_000_000n * 10n ** 6n);
    await musdt.mint(alice.address, 1_000_000n * 10n ** 6n);

    const pool = await setupPool(admin, factory, risk, musdc, musdt);

    const amount0 = 100_000n * 10n ** 6n;
    const amount1 = 100_000n * 10n ** 6n;
    await musdc.connect(alice).approve(await pool.getAddress(), amount0);
    await musdt.connect(alice).approve(await pool.getAddress(), amount1);
    await pool.connect(alice).addLiquidity(alice.address, amount0, amount1, 0, 0);

    const swapIn = 10_000n * 10n ** 6n;
    await musdc.connect(alice).approve(await pool.getAddress(), swapIn);
    const beforeTreasury = await treasury.balanceOfFund(await musdc.getAddress(), 0);
    const beforeRisk = await treasury.balanceOfFund(await musdc.getAddress(), 1);
    const beforeGrowth = await treasury.balanceOfFund(await musdc.getAddress(), 2);
    await pool.connect(alice).swapExactInput(await musdc.getAddress(), swapIn, 0, alice.address, await ethers.provider.getBlock("latest").then((b) => b!.timestamp + 600));

    expect(await treasury.balanceOfFund(await musdc.getAddress(), 0)).to.equal(beforeTreasury + (swapIn * 1n) / 10_000n);
    expect(await treasury.balanceOfFund(await musdc.getAddress(), 1)).to.equal(beforeRisk + (swapIn * 1n) / 10_000n);
    expect(await treasury.balanceOfFund(await musdc.getAddress(), 2)).to.equal(beforeGrowth + (swapIn * 1n) / 10_000n);
  });

  it("router multi-hop devuelve quotes y ejecuta swap", async function () {
    const [admin, bob] = await ethers.getSigners();
    const { risk, treasury, factory, router } = await deploySystem(admin);

    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);
    const mdai = await deployMockToken(admin, "Mock DAI", "mDAI", 18);

    for (const t of [musdc, musdt, mdai]) {
      await t.mint(bob.address, ethers.parseUnits("1000000", await t.decimals()));
    }

    const pool1 = await setupPool(admin, factory, risk, musdc, musdt);
    const pool2 = await setupPool(admin, factory, risk, musdt, mdai);

    await addLiquidityWithAmounts(pool1, bob, musdc, musdt, ethers.parseUnits("100000", 6), ethers.parseUnits("100000", 6));

    await addLiquidityWithAmounts(pool2, bob, musdt, mdai, ethers.parseUnits("100000", 6), ethers.parseUnits("100000", 18));

    const path = [await musdc.getAddress(), await musdt.getAddress(), await mdai.getAddress()];
    const amountIn = ethers.parseUnits("1000", 6);
    const amounts = await router.getAmountsOut(amountIn, path);
    expect(amounts.length).to.equal(3);
    expect(amounts[2]).to.be.gt(0n);

    await musdc.connect(bob).approve(await router.getAddress(), amountIn);
    await router.connect(bob).swapExactTokensForTokens(amountIn, 0n, path, bob.address, (await ethers.provider.getBlock("latest"))!.timestamp + 600);
  });

  it("arbitraje rentable ejecuta y paga fee sobre ganancia", async function () {
    const [admin, trader] = await ethers.getSigners();
    const { fee, risk, treasury, factory, arb } = await deploySystem(admin);

    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);

    await musdc.mint(trader.address, 10_000_000n * 10n ** 6n);
    await musdt.mint(trader.address, 10_000_000n * 10n ** 6n);

    const poolCheap = await setupPool(admin, factory, risk, musdc, musdt);
    const poolRich = await deployExtraPool(await factory.getAddress(), musdc, musdt, risk);

    await musdc.mint(admin.address, 5_000_000n * 10n ** 6n);
    await musdt.mint(admin.address, 5_000_000n * 10n ** 6n);
    await addLiquidityWithAmounts(poolCheap, admin, musdc, musdt, 1_000_000n * 10n ** 6n, 1_000_000n * 10n ** 6n);

    await addLiquidityWithAmounts(poolRich, admin, musdc, musdt, 500_000n * 10n ** 6n, 1_500_000n * 10n ** 6n);

    const amountIn = 75_000n * 10n ** 6n;
    const [simFinal, simProfit] = await arb.simulateTwoPoolArbitrage(
      await poolRich.getAddress(),
      await poolCheap.getAddress(),
      await musdc.getAddress(),
      amountIn,
    );
    expect(simFinal).to.be.gt(amountIn);
    expect(simProfit).to.be.gt(0n);

    const beforeGrowth = await treasury.balanceOfFund(await musdc.getAddress(), 2);
    await musdc.connect(trader).approve(await arb.getAddress(), amountIn);
    await arb.connect(trader).executeTwoPoolArbitrage(
      await poolRich.getAddress(),
      await poolCheap.getAddress(),
      await musdc.getAddress(),
      amountIn,
      1n,
      500,
      (await ethers.provider.getBlock("latest"))!.timestamp + 600,
    );
    expect(await treasury.balanceOfFund(await musdc.getAddress(), 2)).to.be.gt(beforeGrowth);
  });

  it("arbitraje no rentable revierte", async function () {
    const [admin, trader] = await ethers.getSigners();
    const { risk, factory, arb } = await deploySystem(admin);

    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);
    await musdc.mint(trader.address, ethers.parseUnits("100000", 6));

    const p1 = await setupPool(admin, factory, risk, musdc, musdt);
    const p2 = await deployExtraPool(await factory.getAddress(), musdc, musdt, risk);

    const amt = ethers.parseUnits("100000", 6);
    await musdc.mint(admin.address, amt * 2n);
    await musdt.mint(admin.address, amt * 2n);
    await addLiquidityWithAmounts(p1, admin, musdc, musdt, amt, amt);

    await addLiquidityWithAmounts(p2, admin, musdc, musdt, amt, amt);

    const inAmt = ethers.parseUnits("1000", 6);
    await musdc.connect(trader).approve(await arb.getAddress(), inAmt);
    await expect(
      arb.connect(trader).executeTwoPoolArbitrage(
        await p1.getAddress(),
        await p2.getAddress(),
        await musdc.getAddress(),
        inAmt,
        ethers.MaxUint256,
        100,
        (await ethers.provider.getBlock("latest"))!.timestamp + 600,
      ),
    ).to.be.reverted;
  });

  it("pool pausado impide swap", async function () {
    const [admin, alice] = await ethers.getSigners();
    const { risk, factory } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);
    const pool = await setupPool(admin, factory, risk, musdc, musdt);
    await musdc.mint(alice.address, ethers.parseUnits("100000", 6));
    await musdt.mint(alice.address, ethers.parseUnits("100000", 6));
    await musdc.connect(alice).approve(await pool.getAddress(), ethers.MaxUint256);
    await musdt.connect(alice).approve(await pool.getAddress(), ethers.MaxUint256);
    await pool.connect(alice).addLiquidity(alice.address, ethers.parseUnits("10000", 6), ethers.parseUnits("10000", 6), 0, 0);

    await risk.setPoolPaused(await pool.getAddress(), true);
    await musdc.connect(alice).approve(await pool.getAddress(), ethers.parseUnits("100", 6));
    await expect(
      pool.connect(alice).swapExactInput(
        await musdc.getAddress(),
        ethers.parseUnits("100", 6),
        0,
        alice.address,
        (await ethers.provider.getBlock("latest"))!.timestamp + 600,
      ),
    ).to.be.revertedWithCustomError(risk, "PoolPausedError");
  });

  it("slippage protection revierte si minAmountOut excede quote", async function () {
    const [admin, alice] = await ethers.getSigners();
    const { risk, factory } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);
    const pool = await setupPool(admin, factory, risk, musdc, musdt);
    await musdc.mint(alice.address, ethers.parseUnits("100000", 6));
    await musdt.mint(alice.address, ethers.parseUnits("100000", 6));
    await addLiquidityWithAmounts(pool, alice, musdc, musdt, ethers.parseUnits("10000", 6), ethers.parseUnits("10000", 6));

    const amountIn = ethers.parseUnits("100", 6);
    const quote = await pool.getAmountOut(await musdc.getAddress(), amountIn);
    await musdc.connect(alice).approve(await pool.getAddress(), amountIn);
    await expect(
      pool.connect(alice).swapExactInput(
        await musdc.getAddress(),
        amountIn,
        quote + 1n,
        alice.address,
        (await ethers.provider.getBlock("latest"))!.timestamp + 600,
      ),
    ).to.be.revertedWithCustomError(pool, "InsufficientOutput");
  });

  it("max swap del RiskManager bloquea montos grandes", async function () {
    const [admin, alice] = await ethers.getSigners();
    const { risk, factory } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);
    const pool = await setupPool(admin, factory, risk, musdc, musdt);
    await musdc.mint(alice.address, ethers.parseUnits("100000", 6));
    await musdt.mint(alice.address, ethers.parseUnits("100000", 6));
    await addLiquidityWithAmounts(pool, alice, musdc, musdt, ethers.parseUnits("10000", 6), ethers.parseUnits("10000", 6));

    await risk.setMaxSwapAmount(await pool.getAddress(), ethers.parseUnits("10", 6));
    await musdc.connect(alice).approve(await pool.getAddress(), ethers.parseUnits("100", 6));
    await expect(
      pool.connect(alice).swapExactInput(
        await musdc.getAddress(),
        ethers.parseUnits("100", 6),
        0,
        alice.address,
        (await ethers.provider.getBlock("latest"))!.timestamp + 600,
      ),
    ).to.be.revertedWithCustomError(risk, "SwapExceedsMax");
  });

  it("pool pausado permite retirar liquidez", async function () {
    const [admin, alice] = await ethers.getSigners();
    const { risk, factory } = await deploySystem(admin);
    const musdc = await deployMockToken(admin, "Mock USDC", "mUSDC", 6);
    const musdt = await deployMockToken(admin, "Mock USDT", "mUSDT", 6);
    const pool = await setupPool(admin, factory, risk, musdc, musdt);
    await musdc.mint(alice.address, ethers.parseUnits("100000", 6));
    await musdt.mint(alice.address, ethers.parseUnits("100000", 6));
    await addLiquidityWithAmounts(pool, alice, musdc, musdt, ethers.parseUnits("10000", 6), ethers.parseUnits("10000", 6));

    const lpBalance = await pool.balanceOf(alice.address);
    await risk.setPoolPaused(await pool.getAddress(), true);
    await expect(pool.connect(alice).removeLiquidity(alice.address, lpBalance / 2n, 0, 0)).to.not.be.reverted;
  });
});
