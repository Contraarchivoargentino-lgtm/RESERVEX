// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @title RXGGasTokenL1
/// @notice ERC20 en L1 para usar como **gas token** del rollup en el perfil Kurtosis
/// `params-native-gas-predeployed.yml` (campo `gas_token_address`).
/// @dev Solo dev/testnet: `mint` por owner. En mainnet: multisig, límites y cumplimiento legal.
contract RXGGasTokenL1 is ERC20, Ownable {
    error ZeroAddress();

    constructor(address initialOwner) ERC20("ReserveX Gas", "RXG") Ownable(initialOwner) {}

    function mint(address to, uint256 amount) external onlyOwner {
        if (to == address(0)) revert ZeroAddress();
        _mint(to, amount);
    }
}
