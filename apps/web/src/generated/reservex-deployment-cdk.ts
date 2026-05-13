/* Autogenerado desde deployments/reservexCdk.json el 2026-05-12T03:43:16.497Z. No editar a mano. */
export const RESERVEX_DEPLOYMENT_CDK = {
  "schemaVersion": 1,
  "network": "reservexCdk",
  "chainId": 2151908,
  "deployer": "0xE34aaF64b29273B7D567FCFc40544c014EEe9970",
  "contracts": {
    "feeManager": "0xB9a916D022f06778AB3a68139e125E7E7CFBbc66",
    "riskManager": "0x1f7ad7caA53e35b4f0D138dC5CBF91aC108a2674",
    "treasury": "0x322e0cfC33f916379702396E6e41A6d2D97d0D96",
    "factory": "0x2F50ef6b8e8Ee4E579B17619A92dE3E2ffbD8AD2",
    "router": "0xf22E2B040B639180557745F47aB97dFA95B1e22a",
    "arbitrageExecutor": "0x35b75f623311c87863Dd34a1fFE9A62a69fd4F87"
  },
  "tokens": {
    "mUSDC": {
      "address": "0x6c6c009cC348976dB4A908c92B24433d4F6edA43",
      "decimals": 6,
      "symbol": "mUSDC"
    },
    "mUSDT": {
      "address": "0x5A6896A98c4B7C7E8f16d177C719a1d856b9154c",
      "decimals": 6,
      "symbol": "mUSDT"
    },
    "mDAI": {
      "address": "0x74C7Fee023dfdA0648E4586bb54266d6f558b5e5",
      "decimals": 18,
      "symbol": "mDAI"
    },
    "mWETH": {
      "address": "0x35B83D5C0fD081DA9133C590Ac9515D8BF917c03",
      "decimals": 18,
      "symbol": "mWETH"
    }
  },
  "pools": {
    "mUSDC-mUSDT": {
      "address": "0x1Fe038B54aeBf558638CA51C91bC8cCa06609e91",
      "token0": "0x5A6896A98c4B7C7E8f16d177C719a1d856b9154c",
      "token1": "0x6c6c009cC348976dB4A908c92B24433d4F6edA43",
      "riskCategory": 0
    },
    "mUSDC-mDAI": {
      "address": "0xcC626369bD1ff281b22B2dfA71ce0B4776A16568",
      "token0": "0x6c6c009cC348976dB4A908c92B24433d4F6edA43",
      "token1": "0x74C7Fee023dfdA0648E4586bb54266d6f558b5e5",
      "riskCategory": 0
    },
    "mUSDT-mDAI": {
      "address": "0xB05Ab01EC6e9A0510789481d091eA2cd07F0f15d",
      "token0": "0x5A6896A98c4B7C7E8f16d177C719a1d856b9154c",
      "token1": "0x74C7Fee023dfdA0648E4586bb54266d6f558b5e5",
      "riskCategory": 0
    },
    "mWETH-mUSDC": {
      "address": "0x50115eeAf40Afbae4Ff3C4f02c5C8D1688F39A0E",
      "token0": "0x35B83D5C0fD081DA9133C590Ac9515D8BF917c03",
      "token1": "0x6c6c009cC348976dB4A908c92B24433d4F6edA43",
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
