// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

enum RiskCategory {
    A_StableCore,
    B_BlueChip,
    C_Ecosystem,
    D_Experimental,
    X_Blocked
}

interface IReserveXRiskManager {
    function isTokenAllowed(address token) external view returns (bool);

    function poolRiskCategory(address pool) external view returns (RiskCategory);

    function isPoolPaused(address pool) external view returns (bool);

    function maxSwapAmount(address pool) external view returns (uint256);

    function recommendedMaxSlippageBps(address pool) external view returns (uint16);

    function assertSwapAllowed(address pool, address tokenIn, uint256 amountIn) external view;
}
