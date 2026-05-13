// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

import {IReserveXFactory} from "./interfaces/IReserveXFactory.sol";
import {IReserveXPool} from "./interfaces/IReserveXPool.sol";

/// @notice Routing multi-hop contra pools ReserveX.
contract ReserveXRouter is ReentrancyGuard {
    using SafeERC20 for IERC20;

    IReserveXFactory public immutable factory;

    error InvalidPath();
    error PoolMissing();
    error Expired();
    error InsufficientOutput();
    error ZeroAddress();
    error ZeroAmount();

    constructor(address _factory) {
        if (_factory == address(0)) revert ZeroAddress();
        factory = IReserveXFactory(_factory);
    }

    function getAmountsOut(uint256 amountIn, address[] calldata path) external view returns (uint256[] memory amounts) {
        if (path.length < 2) revert InvalidPath();
        for (uint256 i; i < path.length; ++i) {
            if (path[i] == address(0)) revert ZeroAddress();
            if (i < path.length - 1 && path[i] == path[i + 1]) revert InvalidPath();
        }
        amounts = new uint256[](path.length);
        amounts[0] = amountIn;
        for (uint256 i; i < path.length - 1; ++i) {
            address poolAddr = factory.getPool(path[i], path[i + 1]);
            if (poolAddr == address(0)) revert PoolMissing();
            amounts[i + 1] = IReserveXPool(poolAddr).getAmountOut(path[i], amounts[i]);
        }
    }

    function quoteDirect(address tokenIn, address tokenOut, uint256 amountIn) external view returns (uint256 amountOut) {
        address poolAddr = factory.getPool(tokenIn, tokenOut);
        if (poolAddr == address(0)) revert PoolMissing();
        return IReserveXPool(poolAddr).getAmountOut(tokenIn, amountIn);
    }

    function swapExactTokensForTokens(
        uint256 amountIn,
        uint256 amountOutMin,
        address[] calldata path,
        address to,
        uint256 deadline
    ) external nonReentrant {
        if (path.length < 2) revert InvalidPath();
        if (to == address(0)) revert ZeroAddress();
        if (amountIn == 0) revert ZeroAmount();
        if (deadline != 0 && block.timestamp > deadline) revert Expired();
        for (uint256 i; i < path.length; ++i) {
            if (path[i] == address(0)) revert ZeroAddress();
            if (i < path.length - 1 && path[i] == path[i + 1]) revert InvalidPath();
        }

        uint256[] memory amounts = this.getAmountsOut(amountIn, path);
        if (amounts[path.length - 1] < amountOutMin) revert InsufficientOutput();

        IERC20(path[0]).safeTransferFrom(msg.sender, address(this), amountIn);

        for (uint256 i; i < path.length - 1; ++i) {
            address poolAddr = factory.getPool(path[i], path[i + 1]);
            if (poolAddr == address(0)) revert PoolMissing();

            uint256 stepIn = i == 0 ? amountIn : IERC20(path[i]).balanceOf(address(this));
            address recipient = i == path.length - 2 ? to : address(this);

            uint256 stepMinOut = i == path.length - 2 ? amountOutMin : 0;

            IERC20(path[i]).forceApprove(poolAddr, stepIn);
            IReserveXPool(poolAddr).swapExactInput(path[i], stepIn, stepMinOut, recipient, deadline);
        }
    }
}
