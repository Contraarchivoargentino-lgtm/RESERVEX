// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

import {IReserveXPool} from "./interfaces/IReserveXPool.sol";
import {IReserveXFeeManager} from "./interfaces/IReserveXFeeManager.sol";
import {IReserveXRiskManager} from "./interfaces/IReserveXRiskManager.sol";
import {IReserveXFactory} from "./interfaces/IReserveXFactory.sol";
import {ReserveXTreasury, TreasuryFund} from "./ReserveXTreasury.sol";

/// @notice Ejecución atómica de arbitraje entre dos pools del mismo par (MVP interno).
contract ReserveXArbitrageExecutor is ReentrancyGuard {
    using SafeERC20 for IERC20;

    ReserveXTreasury public immutable treasury;
    IReserveXFeeManager public immutable feeManager;

    event ArbitrageExecuted(
        address indexed caller,
        address poolBuy,
        address poolSell,
        address indexed tokenStart,
        uint256 amountIn,
        uint256 amountFinal,
        uint256 profit,
        uint256 protocolFee
    );

    error BadPools();
    error BadToken();
    error Expired();
    error Unprofitable();
    error ZeroAddress();
    error ZeroAmount();
    error InvalidSlippage();

    constructor(address _feeManager, address _treasury) {
        if (_feeManager == address(0) || _treasury == address(0)) revert ZeroAddress();
        feeManager = IReserveXFeeManager(_feeManager);
        treasury = ReserveXTreasury(payable(_treasury));
    }

    function simulateTwoPoolArbitrage(address poolBuy, address poolSell, address tokenStart, uint256 amountIn)
        external
        view
        returns (uint256 amountFinal, uint256 profit)
    {
        if (amountIn == 0) revert ZeroAmount();
        _assertSamePair(poolBuy, poolSell, tokenStart);
        IReserveXPool buy = IReserveXPool(poolBuy);
        address tokenMid = _otherToken(buy, tokenStart);

        uint256 midOut = buy.getAmountOut(tokenStart, amountIn);
        uint256 endOut = IReserveXPool(poolSell).getAmountOut(tokenMid, midOut);
        amountFinal = endOut;
        profit = _computeProfit(amountIn, endOut);
    }

    function executeTwoPoolArbitrage(
        address poolBuy,
        address poolSell,
        address tokenStart,
        uint256 amountIn,
        uint256 minProfit,
        uint16 maxSlippageBps,
        uint256 deadline
    ) external nonReentrant {
        if (deadline != 0 && block.timestamp > deadline) revert Expired();
        if (poolBuy == address(0) || poolSell == address(0)) revert ZeroAddress();
        if (amountIn == 0) revert ZeroAmount();
        if (maxSlippageBps > 10_000) revert InvalidSlippage();
        _assertSamePair(poolBuy, poolSell, tokenStart);

        IReserveXPool buy = IReserveXPool(poolBuy);
        IReserveXPool sell = IReserveXPool(poolSell);
        address tokenMid = _otherToken(buy, tokenStart);

        IReserveXRiskManager risk = IReserveXRiskManager(IReserveXFactory(buy.factory()).riskManager());
        risk.assertSwapAllowed(poolBuy, tokenStart, amountIn);

        IERC20 t0 = IERC20(tokenStart);
        t0.safeTransferFrom(msg.sender, address(this), amountIn);

        uint256 expectedMid = buy.getAmountOut(tokenStart, amountIn);
        uint256 minMid = (expectedMid * (10_000 - uint256(maxSlippageBps))) / 10_000;
        t0.forceApprove(poolBuy, amountIn);
        buy.swapExactInput(tokenStart, amountIn, minMid, address(this), deadline);
        t0.forceApprove(poolBuy, 0);

        IERC20 tm = IERC20(tokenMid);
        uint256 midBalance = tm.balanceOf(address(this));
        risk.assertSwapAllowed(poolSell, tokenMid, midBalance);

        uint256 expectedEnd = sell.getAmountOut(tokenMid, midBalance);
        uint256 minEnd = (expectedEnd * (10_000 - uint256(maxSlippageBps))) / 10_000;
        tm.forceApprove(poolSell, midBalance);
        sell.swapExactInput(tokenMid, midBalance, minEnd, address(this), deadline);
        tm.forceApprove(poolSell, 0);

        uint256 finalBal = t0.balanceOf(address(this));
        if (finalBal < amountIn) revert Unprofitable();
        uint256 profit = _computeProfit(amountIn, finalBal);
        if (profit < minProfit) revert Unprofitable();

        uint256 shareBps = feeManager.arbitrageProfitShareBps();
        uint256 protocolFee = (profit * uint256(shareBps)) / 10_000;

        if (protocolFee > 0) {
            t0.forceApprove(address(treasury), protocolFee);
            treasury.receiveFee(tokenStart, protocolFee, TreasuryFund.GrowthFund);
        }
        t0.forceApprove(address(treasury), 0);

        uint256 toSender = finalBal - protocolFee;
        emit ArbitrageExecuted(msg.sender, poolBuy, poolSell, tokenStart, amountIn, finalBal, profit, protocolFee);
        t0.safeTransfer(msg.sender, toSender);
    }

    function _computeProfit(uint256 amountIn, uint256 amountFinal) internal pure returns (uint256) {
        if (amountFinal <= amountIn) return 0;
        return amountFinal - amountIn;
    }

    function _otherToken(IReserveXPool pool, address tokenStart) internal view returns (address) {
        if (tokenStart == pool.token0()) return pool.token1();
        if (tokenStart == pool.token1()) return pool.token0();
        revert BadToken();
    }

    function _assertSamePair(address poolBuy, address poolSell, address tokenStart) internal view {
        IReserveXPool a = IReserveXPool(poolBuy);
        IReserveXPool b = IReserveXPool(poolSell);
        if (a.token0() != b.token0() || a.token1() != b.token1()) revert BadPools();
        if (tokenStart != a.token0() && tokenStart != a.token1()) revert BadToken();
    }
}
