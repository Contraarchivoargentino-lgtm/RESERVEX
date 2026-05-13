# SECURITY PRE-PUBLIC CHECKLIST — ReserveX

> Lista **mínima** antes de exponer una instancia a Internet (testnet o mainnet). No reemplaza auditoría de contratos, pentest ni revisión legal.

## 1. Secretos y credenciales

| Verificación | Estado esperado |
|--------------|----------------|
| Ninguna **private key** ni mnemonic en git | Buscar: `PRIVATE_KEY=`, `mnemonic`, `DEPLOYER_PRIVATE_KEY=` en commits |
| `.env` / `.env.local` en `.gitignore` | Confirmado en repo |
| `NEXT_PUBLIC_*` sin secretos | Solo variables seguras para browser |
| `RESERVEX_ADMIN_SESSION_SECRET` ≥ 16 chars o Upstash en prod | Ver `next.config.mjs` |
| API keys de RPC en variables de servidor, no en cliente | Revisar `NEXT_PUBLIC_*` |

## 2. Superficie de API

| Ruta | Riesgo | Mitigación |
|------|--------|------------|
| `/api/admin/*` | Alto | Password fuerte, HTTPS, rate limit, IP allowlist si aplica |
| `/api/build-swap`, `/api/build-arbitrage` | Alto | `RESERVEX_API_ENFORCE_KEYS`, CORS restringido |
| `/api/quote` | Medio | Mismo criterio |

## 3. CORS y cabeceras

- `RESERVEX_API_CORS_ORIGINS`: lista explícita; evitar `*` en producción.
- CSP y HSTS según `next.config.mjs` y `RESERVEX_ENABLE_HSTS`.

## 4. Exposición de implementación

- Errores de API: no incluir stack traces en producción (Next/Express ya limitan en parte).
- Rutas absolutas en `/api/deployment`: útil en dev; en prod considerar ocultar path completo o sanitizar.

## 5. Datos y narrativa

- No presentar métricas **mock** como KPI institucionales: `APP_ENV=production` debe desactivar mocks (ver `allowMockData()`).
- Panel operaciones debe mostrar etiqueta **LOCAL DEV / TESTNET / PRODUCTION**.

## 6. Artefactos en repo

- `deployments/*.json`: direcciones públicas OK; no claves.
- `apps/indexer/data/indexed-state.json`: puede contener metadatos de dev; evaluar si debe excluirse de imágenes Docker públicas.

## 7. Comandos recomendados antes de publicar

Desde `apps/web`:

```bash
npm run check:security
npm run check:production
npm run check:reality
```

Desde la raíz del monorepo (contratos + toolchain):

```bash
make security-all
make validate-deployment   # con RPC activo
```

## 8. Hallazgos conocidos del repo (mayo 2026)

- Documentación de ejemplo (`TESTNET_BETA.md`, guías) puede mencionar variables sensibles como **placeholders**: no copiar literales a producción.
- Panel admin es **MVP**: no sustituye controles de acceso enterprise.

*Actualizar este documento cuando cambie la superficie de API o el modelo de sesión admin.*
