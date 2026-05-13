// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IReserveXPool {
    function token0() external view returns (address);

    function token1() external view returns (address);

    function factory() external view returns (address);

    function getReserves() external view returns (uint112 reserve0, uint112 reserve1, uint32 blockTimestampLast);

    function totalSupply() external view returns (uint256);

    function balanceOf(address account) external view returns (uint256);

    function getAmountOut(address tokenIn, uint256 amountIn) external view returns (uint256 amountOut);

    function addLiquidity(address to, uint256 amount0Desired, uint256 amount1Desired, uint256 amount0Min, uint256 amount1Min)
        external
        returns (uint256 liquidity);

    function removeLiquidity(address to, uint256 liquidity, uint256 amount0Min, uint256 amount1Min)
        external
        returns (uint256 amount0, uint256 amount1);

    function swapExactInput(address tokenIn, uint256 amountIn, uint256 amountOutMin, address to, uint256 deadline)
        external
        returns (uint256 amountOut);

    function collectFees() external returns (uint256 amount0, uint256 amount1);
}
