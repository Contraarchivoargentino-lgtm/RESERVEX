# Deployments

Los scripts de Hardhat escriben un JSON por red:

- `localhost.json` — Hardhat local / red 31337.
- `baseMainnet.json` — despliegue de producción (script `deploy-production.ts`, Base 8453, sin tokens mock).
- `baseSepolia.json` — futuro deploy controlado en Base Sepolia.

Cada archivo contiene:

- direcciones de contratos core;
- tokens mock;
- pools seed;
- `chainId`;
- `deployer`;
- versión de schema.

No subir claves privadas ni `.env`. Las direcciones sí pueden versionarse para reproducibilidad de testnet.

