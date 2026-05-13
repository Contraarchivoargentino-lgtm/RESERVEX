// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IReserveXRiskManager, RiskCategory} from "./interfaces/IReserveXRiskManager.sol";

/// @notice Límites operativos MVP: sin control de fondos de usuarios, solo pausas y listas.
contract ReserveXRiskManager is Ownable, IReserveXRiskManager {
    mapping(address token => bool) public tokenAllowed;
    mapping(address pool => RiskCategory) public poolRiskCategory;
    mapping(address pool => bool) public poolPaused;
    mapping(address pool => uint256) public maxSwapAmount;
    mapping(address pool => uint16) public recommendedMaxSlippageBps;

    event TokenAllowedUpdated(address indexed token, bool allowed);
    event RiskCategoryUpdated(address indexed pool, RiskCategory category);
    event PoolPaused(address indexed pool);
    event PoolUnpaused(address indexed pool);
    event MaxSwapAmountUpdated(address indexed pool, uint256 amount);
    event RecommendedSlippageUpdated(address indexed pool, uint16 bps);

    error TokenNotAllowed();
    error PoolBlocked();
    error PoolPausedError();
    error SwapExceedsMax();

    constructor(address initialOwner) Ownable(initialOwner) {}

    function setTokenAllowed(address token, bool allowed) external onlyOwner {
        tokenAllowed[token] = allowed;
        emit TokenAllowedUpdated(token, allowed);
    }

    function setPoolRiskCategory(address pool, RiskCategory category) external onlyOwner {
        poolRiskCategory[pool] = category;
        emit RiskCategoryUpdated(pool, category);
    }

    function setPoolPaused(address pool, bool paused) external onlyOwner {
        poolPaused[pool] = paused;
        if (paused) emit PoolPaused(pool);
        else emit PoolUnpaused(pool);
    }

    function setMaxSwapAmount(address pool, uint256 amount) external onlyOwner {
        maxSwapAmount[pool] = amount;
        emit MaxSwapAmountUpdated(pool, amount);
    }

    function setRecommendedMaxSlippageBps(address pool, uint16 bps) external onlyOwner {
        recommendedMaxSlippageBps[pool] = bps;
        emit RecommendedSlippageUpdated(pool, bps);
    }

    function isTokenAllowed(address token) external view override returns (bool) {
        return tokenAllowed[token];
    }

    function isPoolPaused(address pool) external view override returns (bool) {
        return poolPaused[pool];
    }

    function assertSwapAllowed(address pool, address tokenIn, uint256 amountIn) external view override {
        RiskCategory c = poolRiskCategory[pool];
        if (c == RiskCategory.X_Blocked) revert PoolBlocked();
        if (poolPaused[pool]) revert PoolPausedError();
        if (!tokenAllowed[tokenIn]) revert TokenNotAllowed();
        uint256 cap = maxSwapAmount[pool];
        if (cap != 0 && amountIn > cap) revert SwapExceedsMax();
    }
}
