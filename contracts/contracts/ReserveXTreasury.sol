// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import {SafeERC20} from "@openzeppelin/contracts/token/ERC20/utils/SafeERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ReentrancyGuard} from "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

enum TreasuryFund {
    Treasury,
    RiskFund,
    GrowthFund,
    GovernanceFund
}

/// @notice Tesorería protocolaria: contabilidad lógica por bucket, sin custodia off-chain de claves de usuarios.
contract ReserveXTreasury is Ownable, ReentrancyGuard {
    using SafeERC20 for IERC20;

    mapping(TreasuryFund => mapping(address token => uint256 balance)) public fundBalances;

    event TreasuryDeposit(address indexed token, uint256 amount, TreasuryFund indexed fund, address indexed payer);
    event TreasuryWithdraw(
        address indexed token,
        uint256 amount,
        TreasuryFund indexed fund,
        address recipient,
        address indexed by
    );

    error InvalidAmount();
    error InsufficientFundBalance();
    error ZeroAddress();

    constructor(address initialOwner) Ownable(initialOwner) {}

    /// @notice Ingresa tokens ya aprobados hacia la tesorería y acredita un bucket.
    function receiveFee(address token, uint256 amount, TreasuryFund fund) external nonReentrant {
        if (token == address(0)) revert ZeroAddress();
        if (amount == 0) revert InvalidAmount();
        IERC20(token).safeTransferFrom(msg.sender, address(this), amount);
        fundBalances[fund][token] += amount;
        emit TreasuryDeposit(token, amount, fund, msg.sender);
    }

    /// @notice Retiros solo owner (MVP/testnet). Producción futura: timelock/multisig.
    function withdraw(address token, uint256 amount, TreasuryFund fund, address recipient)
        external
        onlyOwner
        nonReentrant
    {
        if (token == address(0) || recipient == address(0)) revert ZeroAddress();
        if (amount == 0) revert InvalidAmount();
        if (fundBalances[fund][token] < amount) revert InsufficientFundBalance();
        fundBalances[fund][token] -= amount;
        IERC20(token).safeTransfer(recipient, amount);
        emit TreasuryWithdraw(token, amount, fund, recipient, msg.sender);
    }

    function balanceOfFund(address token, TreasuryFund fund) external view returns (uint256) {
        return fundBalances[fund][token];
    }
}
