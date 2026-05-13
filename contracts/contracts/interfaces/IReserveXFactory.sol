// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

interface IReserveXFactory {
    function feeManager() external view returns (address);

    function riskManager() external view returns (address);

    function treasury() external view returns (address);

    function getPool(address tokenA, address tokenB) external view returns (address pool);

    function allPools(uint256 index) external view returns (address);

    function allPoolsLength() external view returns (uint256);

    function createPool(address tokenA, address tokenB) external returns (address pool);
}
