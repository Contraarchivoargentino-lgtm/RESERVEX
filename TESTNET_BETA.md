# ReserveX Testnet Beta

## Objetivo

Desplegar ReserveX en una testnet EVM pública, empezando por **Base Sepolia**, sin mainnet y sin valor real.

## Requisitos

1. Wallet con ETH de Base Sepolia para gas.
2. RPC:

```bash
cd contracts
cp .env.example .env
```

Configurar:

```bash
BASE_SEPOLIA_RPC_URL=https://...
PRIVATE_KEY=0x...
BASESCAN_API_KEY=...
```

## Deploy

```bash
cd contracts
npm run compile
npm run deploy:base-sepolia
```

El script:

- despliega `FeeManager`, `RiskManager`, `Treasury`, `Factory`, `Router`, `ArbitrageExecutor`;
- despliega `mUSDC`, `mUSDT`, `mDAI`, `mWETH`;
- mintea liquidez seed al deployer;
- habilita tokens en riesgo;
- crea pools iniciales;
- agrega liquidez;
- escribe `deployments/baseSepolia.json`;
- actualiza `web/src/generated/reservex-local.ts` para pruebas rápidas del frontend.

## Faucet de mocks

Después del deploy:

```bash
RECIPIENT=0xWallet AMOUNT=10000 npm run mint-mocks:base-sepolia
```

Los tokens mock no tienen valor real.

## Frontend

Copiar direcciones desde `deployments/baseSepolia.json` o usar el export generado:

```bash
cd apps/web
npm run dev:reservex
```

Abrir `http://127.0.0.1:3010`.

## Explorer

Usar BaseScan Sepolia:

- `https://sepolia.basescan.org/address/<address>`
- `https://sepolia.basescan.org/tx/<txHash>`

## Límites

- No mainnet.
- No bridge real.
- No stablecoins reales.
- No promesa de rendimiento.
- No custodia: usuarios firman desde su wallet.

