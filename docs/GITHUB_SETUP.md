# Subir ReserveX a GitHub

El repositorio Git está en la raíz del proyecto. Si aún no tenés commits, el primer paso es crear el commit inicial (o ejecutá los comandos de abajo).

## 1. Crear el repositorio en GitHub

1. Entrá a [github.com/new](https://github.com/new).
2. Nombre del repo (ej. `reservex` o `RESERVA-X`).
3. **No** marques “Add README” si ya tenés código local (evita conflictos).
4. Creá el repo vacío.

## 2. Conectar y subir (HTTPS)

Reemplazá `USUARIO` y `REPO`:

```bash
cd "/ruta/al/proyecto/RESERVA X"
git remote add origin https://github.com/USUARIO/REPO.git
git branch -M main
git push -u origin main
```

GitHub pedirá autenticación: **Personal Access Token** (classic) con scope `repo`, o **GitHub CLI** (`gh auth login`).

## 2b. Con GitHub CLI (opcional)

```bash
gh repo create USUARIO/REPO --private --source=. --remote=origin --push
```

(Ajustá `--public` si querés repo público.)

## 3. SSH (alternativa)

```bash
git remote add origin git@github.com:USUARIO/REPO.git
git push -u origin main
```

## 4. Qué no debe subirse

Revisá `.gitignore` en la raíz: `.env`, `.env.local`, `node_modules/`, `.next/`, `apps/web/var/`, `.vercel/`, artefactos Hardhat, etc.

Antes del primer push conviene:

```bash
git status
```

Si aparece algún `.env` o clave, **no** lo agregues; actualizá `.gitignore` y volvé a `git add`.

## 5. CI en GitHub

Ya existe `.github/workflows/ci.yml`. Tras el push, la pestaña **Actions** ejecutará los jobs configurados (contratos, etc.).
