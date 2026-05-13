// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

enum PoolFeeClass {
    StableCore,
    BlueChip,
    Ecosystem,
    Experimental
}

interface IReserveXFeeManager {
    struct PoolFees {
        uint16 totalBps;
        uint16 lpBps;
        uint16 treasuryBps;
        uint16 riskBps;
        uint16 growthBps;
    }

    function poolClass(address pool) external view returns (PoolFeeClass);

    function poolFeeOverride(address pool) external view returns (bool exists, PoolFees memory fees);

    function arbitrageProfitShareBps() external view returns (uint16);

    function getEffectivePoolFees(address pool) external view returns (PoolFees memory);
}
