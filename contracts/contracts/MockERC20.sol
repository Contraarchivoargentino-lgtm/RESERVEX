// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";

/// @notice ERC20 de prueba: `mint` público opcional para local/testnet. No usar en producción.
contract MockERC20 is ERC20, Ownable {
    uint8 private immutable _customDecimals;
    bool public allowPublicMint;

    event PublicMintToggled(bool allowed);

    error ZeroAddress();

    constructor(address initialOwner, string memory name_, string memory symbol_, uint8 decimals_, bool _allowPublicMint)
        ERC20(name_, symbol_)
        Ownable(initialOwner)
    {
        _customDecimals = decimals_;
        allowPublicMint = _allowPublicMint;
    }

    function decimals() public view override returns (uint8) {
        return _customDecimals;
    }

    function setAllowPublicMint(bool allowed) external onlyOwner {
        allowPublicMint = allowed;
        emit PublicMintToggled(allowed);
    }

    function mint(address to, uint256 amount) external {
        if (to == address(0)) revert ZeroAddress();
        if (!allowPublicMint) {
            _checkOwner();
        }
        _mint(to, amount);
    }
}
