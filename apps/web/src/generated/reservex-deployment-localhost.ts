/* Autogenerado desde deployments/localhost.json el 2026-05-12T03:43:16.497Z. No editar a mano. */
export const RESERVEX_DEPLOYMENT_LOCALHOST = {
  "schemaVersion": 1,
  "network": "localhost",
  "chainId": 31337,
  "deployer": "0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266",
  "contracts": {
    "feeManager": "0x5FbDB2315678afecb367f032d93F642f64180aa3",
    "riskManager": "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512",
    "treasury": "0x9fE46736679d2D9a65F0992F2272dE9f3c7fa6e0",
    "factory": "0xCf7Ed3AccA5a467e9e704C703E8D87F634fB0Fc9",
    "router": "0xDc64a140Aa3E981100a9becA4E685f962f0cF6C9",
    "arbitrageExecutor": "0x5FC8d32690cc91D4c39d9d3abcBD16989F875707"
  },
  "tokens": {
    "mUSDC": {
      "address": "0x0165878A594ca255338adfa4d48449f69242Eb8F",
      "decimals": 6,
      "symbol": "mUSDC"
    },
    "mUSDT": {
      "address": "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318",
      "decimals": 6,
      "symbol": "mUSDT"
    },
    "mDAI": {
      "address": "0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0",
      "decimals": 18,
      "symbol": "mDAI"
    },
    "mWETH": {
      "address": "0x0B306BF915C4d645ff596e518fAf3F9669b97016",
      "decimals": 18,
      "symbol": "mWETH"
    }
  },
  "pools": {
    "mUSDC-mUSDT": {
      "address": "0xd8058efe0198ae9dD7D563e1b4938Dcbc86A1F81",
      "token0": "0x0165878A594ca255338adfa4d48449f69242Eb8F",
      "token1": "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318",
      "riskCategory": 0
    },
    "mUSDC-mDAI": {
      "address": "0x6D544390Eb535d61e196c87d6B9c80dCD8628Acd",
      "token0": "0x0165878A594ca255338adfa4d48449f69242Eb8F",
      "token1": "0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0",
      "riskCategory": 0
    },
    "mUSDT-mDAI": {
      "address": "0xB1eDe3F5AC8654124Cb5124aDf0Fd3885CbDD1F7",
      "token0": "0x8A791620dd6260079BF849Dc5567aDC3F2FdC318",
      "token1": "0xA51c1fc2f0D1a1b8494Ed1FE312d7C3a78Ed91C0",
      "riskCategory": 0
    },
    "mWETH-mUSDC": {
      "address": "0xA6D6d7c556ce6Ada136ba32Dbe530993f128CA44",
      "token0": "0x0165878A594ca255338adfa4d48449f69242Eb8F",
      "token1": "0x0B306BF915C4d645ff596e518fAf3F9669b97016",
      "riskCategory": 1
    }
  },
  "seededLiquidity": [
    {
      "id": "mUSDC-mUSDT",
      "tokenA": "mUSDC",
      "tokenB": "mUSDT",
      "amountAHuman": "1000000",
      "amountBHuman": "1000000",
      "riskCategory": 0
    },
    {
      "id": "mUSDC-mDAI",
      "tokenA": "mUSDC",
      "tokenB": "mDAI",
      "amountAHuman": "1000000",
      "amountBHuman": "1000000",
      "riskCategory": 0
    },
    {
      "id": "mUSDT-mDAI",
      "tokenA": "mUSDT",
      "tokenB": "mDAI",
      "amountAHuman": "750000",
      "amountBHuman": "750000",
      "riskCategory": 0
    },
    {
      "id": "mWETH-mUSDC",
      "tokenA": "mWETH",
      "tokenB": "mUSDC",
      "amountAHuman": "1000",
      "amountBHuman": "3000000",
      "riskCategory": 1
    }
  ]
} as const;
