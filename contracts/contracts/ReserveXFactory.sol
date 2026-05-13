// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {IReserveXFactory} from "./interfaces/IReserveXFactory.sol";
import {ReserveXPool} from "./ReserveXPool.sol";

/// @notice Crea pools y mantiene el registro. Modo curado: solo owner.
contract ReserveXFactory is Ownable, IReserveXFactory {
    address public feeManager;
    address public riskManager;
    address public treasury;

    mapping(address => mapping(address => address)) private _poolOf;
    address[] public allPools;

    bool public curatedMode;

    event PoolCreated(address indexed token0, address indexed token1, address pool, uint256 index);

    error IdenticalTokens();
    error ZeroAddress();
    error PoolExists();
    error NotCurator();

    constructor(address initialOwner, address _feeManager, address _riskManager, address _treasury) Ownable(initialOwner) {
        if (_feeManager == address(0) || _riskManager == address(0) || _treasury == address(0)) revert ZeroAddress();
        feeManager = _feeManager;
        riskManager = _riskManager;
        treasury = _treasury;
        curatedMode = true;
    }

    function setCuratedMode(bool enabled) external onlyOwner {
        curatedMode = enabled;
    }

    function setAdmins(address _feeManager, address _riskManager, address _treasury) external onlyOwner {
        if (_feeManager == address(0) || _riskManager == address(0) || _treasury == address(0)) revert ZeroAddress();
        feeManager = _feeManager;
        riskManager = _riskManager;
        treasury = _treasury;
    }

    function createPool(address tokenA, address tokenB) external override returns (address pool) {
        if (curatedMode && msg.sender != owner()) revert NotCurator();
        if (tokenA == tokenB) revert IdenticalTokens();
        (address t0, address t1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
        if (t0 == address(0)) revert ZeroAddress();
        if (_poolOf[t0][t1] != address(0)) revert PoolExists();

        ReserveXPool p = new ReserveXPool(t0, t1, address(this));
        pool = address(p);
        _poolOf[t0][t1] = pool;
        _poolOf[t1][t0] = pool;
        allPools.push(pool);

        emit PoolCreated(t0, t1, pool, allPools.length - 1);
    }

    function getPool(address tokenA, address tokenB) external view override returns (address pool) {
        (address t0, address t1) = tokenA < tokenB ? (tokenA, tokenB) : (tokenB, tokenA);
        pool = _poolOf[t0][t1];
    }

    function allPoolsLength() external view override returns (uint256) {
        return allPools.length;
    }
}
