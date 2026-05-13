// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";
import {Math} from "@openzeppelin/contracts/utils/math/Math.sol";

import {IReserveXFactory} from "./interfaces/IReserveXFactory.sol";
import {IReserveXFeeManager} from "./interfaces/IReserveXFeeManager.sol";
import {IReserveXRiskManager} from "./interfaces/IReserveXRiskManager.sol";
import {ReserveXTreasury, TreasuryFund} from "./ReserveXTreasury.sol";

/// @notice AMM constant product (x*y=k) con fees LP / tesorería / fondo de riesgo.
/// @dev En el primer mint se queman `MINIMUM_LIQUIDITY` shares (dirección muerta), mitigando inflación de LP en el depósito inicial (patrón Uniswap V2).
contract ReserveXPool is ERC20, ReentrancyGuard {
    using SafeERC20 for IERC20;

    uint256 internal constant MINIMUM_LIQUIDITY = 1000;

    address public immutable token0;
    address public immutable token1;
    address public immutable factory;

    uint256 private _reserve0;
    uint256 private _reserve1;

    event LiquidityAdded(address indexed provider, uint256 amount0, uint256 amount1, uint256 liquidity);
    event LiquidityRemoved(address indexed provider, uint256 amount0, uint256 amount1, uint256 liquidity);
    event SwapExecuted(address indexed sender, address indexed tokenIn, uint256 amountIn, uint256 amountOut, address indexed to);
    event ProtocolFeeCollected(address indexed token, uint256 treasuryFee, uint256 riskFee);

    error InvalidToken();
    error InsufficientLiquidityMint();
    error InsufficientLiquidityBurn();
    error InsufficientAmount();
    error InsufficientOutput();
    error Expired();
    error ZeroAddress();
    error ZeroAmount();

    constructor(address _token0, address _token1, address _factory) ERC20("ReserveX LP", "RXLP") {
        token0 = _token0;
        token1 = _token1;
        factory = _factory;
    }

    function getReserves() public view returns (uint256 r0, uint256 r1) {
        return (_reserve0, _reserve1);
    }

    function _feeManager() internal view returns (IReserveXFeeManager) {
        return IReserveXFeeManager(IReserveXFactory(factory).feeManager());
    }

    function _risk() internal view returns (IReserveXRiskManager) {
        return IReserveXRiskManager(IReserveXFactory(factory).riskManager());
    }

    function _treasury() internal view returns (ReserveXTreasury) {
        return ReserveXTreasury(payable(IReserveXFactory(factory).treasury()));
    }

    function addLiquidity(address to, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min)
        external
        nonReentrant
        returns (uint256 liquidity)
    {
        if (to == address(0)) revert ZeroAddress();
        IERC20 t0 = IERC20(token0);
        IERC20 t1 = IERC20(token1);
        t0.safeTransferFrom(msg.sender, address(this), amount0Desired);
        t1.safeTransferFrom(msg.sender, address(this), amount1Desired);

        (uint256 r0, uint256 r1) = getReserves();
        uint256 bal0 = t0.balanceOf(address(this));
        uint256 bal1 = t1.balanceOf(address(this));
        uint256 amount0 = bal0 - r0;
        uint256 amount1 = bal1 - r1;

        uint256 _total = totalSupply();
        if (_total == 0) {
            liquidity = Math.sqrt(amount0 * amount1) - MINIMUM_LIQUIDITY;
            if (liquidity <= MINIMUM_LIQUIDITY) revert InsufficientLiquidityMint();
            _mint(address(0x000000000000000000000000000000000000dEaD), MINIMUM_LIQUIDITY);
            if (amount0 < amount0Min || amount1 < amount1Min) revert InsufficientAmount();
        } else {
            liquidity = Math.min(amount0 * _total / r0, amount1 * _total / r1);
            if (liquidity == 0) revert InsufficientLiquidityMint();
            uint256 a0 = liquidity * r0 / _total;
            uint256 a1 = liquidity * r1 / _total;
            if (a0 < amount0Min || a1 < amount1Min) revert InsufficientAmount();
        }

        _mint(to, liquidity);
        _syncReserves();

        emit LiquidityAdded(to, amount0, amount1, liquidity);
    }

    function removeLiquidity(address to, uint256 liquidity, uint256 amount0Min, uint256 amount1Min)
        external
        nonReentrant
        returns (uint256 amount0, uint256 amount1)
    {
        if (to == address(0)) revert ZeroAddress();
        if (liquidity == 0) revert InsufficientLiquidityBurn();
        (uint256 r0, uint256 r1) = getReserves();
        uint256 _total = totalSupply();

        amount0 = liquidity * r0 / _total;
        amount1 = liquidity * r1 / _total;
        if (amount0 < amount0Min || amount1 < amount1Min) revert InsufficientAmount();

        _burn(msg.sender, liquidity);
        IERC20(token0).safeTransfer(to, amount0);
        IERC20(token1).safeTransfer(to, amount1);
        _syncReserves();

        emit LiquidityRemoved(to, amount0, amount1, liquidity);
    }

    function getAmountOut(address tokenIn, uint256 amountIn) public view returns (uint256 amountOut) {
        if (tokenIn != token0 && tokenIn != token1) revert InvalidToken();
        if (amountIn == 0) return 0;

        IReserveXFeeManager.PoolFees memory fees = _feeManager().getEffectivePoolFees(address(this));

        uint256 amountAfterProtocol = amountIn;
        amountAfterProtocol -= (uint256(amountIn) * fees.treasuryBps) / 10_000;
        amountAfterProtocol -= (uint256(amountIn) * fees.riskBps) / 10_000;
        amountAfterProtocol -= (uint256(amountIn) * fees.growthBps) / 10_000;
        uint256 amountInWithLpFee = (amountAfterProtocol * (10_000 - uint256(fees.lpBps))) / 10_000;

        (uint256 rIn, uint256 rOut) = tokenIn == token0 ? (_reserve0, _reserve1) : (_reserve1, _reserve0);
        if (rIn == 0 || rOut == 0) revert InsufficientLiquidityMint();

        uint256 numerator = rOut * amountInWithLpFee;
        uint256 denominator = rIn + amountInWithLpFee;
        amountOut = numerator / denominator;
    }

    function swapExactInput(address tokenIn, uint256 amountIn, uint256 amountOutMin, address to, uint256 deadline)
        external
        nonReentrant
        returns (uint256 amountOut)
    {
        if (to == address(0)) revert ZeroAddress();
        if (amountIn == 0) revert ZeroAmount();
        if (deadline != 0 && block.timestamp > deadline) revert Expired();
        if (tokenIn != token0 && tokenIn != token1) revert InvalidToken();

        _risk().assertSwapAllowed(address(this), tokenIn, amountIn);

        IReserveXFeeManager.PoolFees memory fees = _feeManager().getEffectivePoolFees(address(this));

        IERC20 tIn = IERC20(tokenIn);
        tIn.safeTransferFrom(msg.sender, address(this), amountIn);

        uint256 treasuryFee = (uint256(amountIn) * fees.treasuryBps) / 10_000;
        uint256 riskFee = (uint256(amountIn) * fees.riskBps) / 10_000;
        uint256 growthFee = (uint256(amountIn) * fees.growthBps) / 10_000;
        ReserveXTreasury tr = _treasury();

        if (treasuryFee > 0) {
            tIn.forceApprove(address(tr), treasuryFee);
            tr.receiveFee(tokenIn, treasuryFee, TreasuryFund.Treasury);
        }
        if (riskFee > 0) {
            tIn.forceApprove(address(tr), riskFee);
            tr.receiveFee(tokenIn, riskFee, TreasuryFund.RiskFund);
        }
        if (growthFee > 0) {
            tIn.forceApprove(address(tr), growthFee);
            tr.receiveFee(tokenIn, growthFee, TreasuryFund.GrowthFund);
        }
        tIn.forceApprove(address(tr), 0);

        uint256 amountAfterProtocol = amountIn - treasuryFee - riskFee - growthFee;
        uint256 amountInWithLpFee = (amountAfterProtocol * (10_000 - uint256(fees.lpBps))) / 10_000;

        bool zeroForOne = tokenIn == token0;
        (uint256 r0, uint256 r1) = getReserves();

        uint256 rIn = zeroForOne ? r0 : r1;
        uint256 rOut = zeroForOne ? r1 : r0;

        uint256 numerator = rOut * amountInWithLpFee;
        uint256 denominator = rIn + amountInWithLpFee;
        amountOut = numerator / denominator;
        if (amountOut < amountOutMin) revert InsufficientOutput();

        uint256 newRIn = rIn + amountAfterProtocol;
        uint256 newROut = rOut - amountOut;

        if (zeroForOne) {
            _reserve0 = newRIn;
            _reserve1 = newROut;
            IERC20(token1).safeTransfer(to, amountOut);
        } else {
            _reserve1 = newRIn;
            _reserve0 = newROut;
            IERC20(token0).safeTransfer(to, amountOut);
        }
        _syncReserves();

        emit SwapExecuted(msg.sender, tokenIn, amountIn, amountOut, to);
        emit ProtocolFeeCollected(tokenIn, treasuryFee, riskFee);
    }

    function collectFees() external nonReentrant returns (uint256 amount0, uint256 amount1) {
        _syncReserves();
        return (_reserve0, _reserve1);
    }

    function _syncReserves() internal {
        _reserve0 = IERC20(token0).balanceOf(address(this));
        _reserve1 = IERC20(token1).balanceOf(address(this));
    }
}
