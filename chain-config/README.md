# chain-config

Módulo **mock / documental** para **ReserveX Chain**: IDs de red placeholder, política de gas, especificación de **RXG** y `genesis.mock.json`. **No** inicia nodos ni rollups.

Consumo desde el frontend Next.js:

```ts
import { getChainConfig, DEFAULT_GAS_POLICY } from "@reservex/chain-config";
```

Alias definido en `web/tsconfig.json`.

Estrategia para cuándo activar Devnet: `DEVNET_STRATEGY.md`.
