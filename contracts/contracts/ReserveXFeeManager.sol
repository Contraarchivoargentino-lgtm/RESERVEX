// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IReserveXFeeManager, PoolFeeClass} from "./interfaces/IReserveXFeeManager.sol";

/// @notice Configura comisiones del protocolo y overrides por pool / clase.
contract ReserveXFeeManager is Ownable, IReserveXFeeManager {
    uint16 internal constant BPS = 10_000;

    PoolFees public globalFees;

    uint16 public arbitrageProfitShareBps;

    mapping(address pool => PoolFees fees) public poolFeesOverride;
    mapping(address pool => bool) public hasPoolOverride;

    mapping(address pool => PoolFeeClass class_) public poolClass;

    event FeeUpdated(PoolFees globalFees);
    event PoolFeeOverrideSet(address indexed pool, PoolFees fees, bool active);
    event PoolClassSet(address indexed pool, PoolFeeClass class_);
    event ArbitrageProfitShareUpdated(uint16 bps);

    error InvalidBps();

    constructor(address initialOwner) Ownable(initialOwner) {
        // StableCore-style default: 10 bps total; 7 LP / 1 treasury / 1 risk / 1 growth (ajustable por owner).
        globalFees = PoolFees({totalBps: 10, lpBps: 7, treasuryBps: 1, riskBps: 1, growthBps: 1});
        arbitrageProfitShareBps = 500;
    }

    function setGlobalFees(PoolFees calldata fees) external onlyOwner {
        _validateFees(fees);
        globalFees = fees;
        emit FeeUpdated(fees);
    }

    function setPoolFeeOverride(address pool, PoolFees calldata fees, bool active) external onlyOwner {
        if (active) _validateFees(fees);
        hasPoolOverride[pool] = active;
        if (active) {
            poolFeesOverride[pool] = fees;
        }
        emit PoolFeeOverrideSet(pool, fees, active);
    }

    function setPoolClass(address pool, PoolFeeClass class_) external onlyOwner {
        poolClass[pool] = class_;
        emit PoolClassSet(pool, class_);
    }

    function setArbitrageProfitShareBps(uint16 bps) external onlyOwner {
        if (bps > BPS) revert InvalidBps();
        arbitrageProfitShareBps = bps;
        emit ArbitrageProfitShareUpdated(bps);
    }

    function poolFeeOverride(address pool) external view returns (bool exists, PoolFees memory fees) {
        exists = hasPoolOverride[pool];
        fees = poolFeesOverride[pool];
    }

    function getEffectivePoolFees(address pool) external view override returns (PoolFees memory) {
        if (hasPoolOverride[pool]) {
            return poolFeesOverride[pool];
        }
        return globalFees;
    }

    function _validateFees(PoolFees memory fees) internal pure {
        if (
            fees.totalBps > BPS || fees.lpBps > BPS || fees.treasuryBps > BPS || fees.riskBps > BPS
                || fees.growthBps > BPS
        ) {
            revert InvalidBps();
        }
        if (uint256(fees.lpBps) + fees.treasuryBps + fees.riskBps + fees.growthBps != fees.totalBps) {
            revert InvalidBps();
        }
    }
}
