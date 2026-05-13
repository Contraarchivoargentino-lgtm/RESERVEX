# Fixtures (solo desarrollo)

Estos módulos contienen **datos ficticios** para la UI/API cuando `APP_ENV` es `local` y `allowMockData()` es `true`.

En `testnet` o `production` el runtime **no** debe cargar estos datos como fuente de verdad (ver `lib/data-source/mode.ts` y `lib/runtime/deployment-guard.ts`).
