// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import {IERC20} from "@openzeppelin/contracts/token/ERC20/IERC20.sol";

/// @notice Convención: las LP shares del MVP son el propio contrato `ReserveXPool` (hereda ERC20).
/// Esta interfaz documenta el tipo esperado para integraciones y futuras migraciones a LP dedicado por par.
interface IReserveXLPToken is IERC20 {}
