#!/usr/bin/env bash
# Verificación no destructiva de herramientas de cadena (Docker/Kurtosis opcional, RPC).
# Uso: bash chain/cdk/scripts/chain-security-check.sh
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
echo "[chain-security-check] ROOT=$ROOT"

if command -v docker >/dev/null 2>&1; then
  echo "[chain-security-check] docker: $(docker version --format '{{.Server.Version}}' 2>/dev/null || echo ok)"
else
  echo "[chain-security-check] AVISO: docker no encontrado"
fi

if command -v kurtosis >/dev/null 2>&1; then
  echo "[chain-security-check] kurtosis presente"
else
  echo "[chain-security-check] AVISO: kurtosis CLI no encontrado (solo necesario para CDK local)"
fi

RPC="${RESERVEX_CDK_L2_RPC_URL:-${RESERVEX_RPC_URL:-}}"
if [[ -z "$RPC" ]]; then
  echo "[chain-security-check] Sin RESERVEX_CDK_L2_RPC_URL / RESERVEX_RPC_URL — omitido eth_chainId"
  exit 0
fi

CHAIN_HEX="$(curl -sf -X POST "$RPC" -H 'content-type: application/json' \
  -d '{"jsonrpc":"2.0","id":1,"method":"eth_chainId","params":[]}' | sed -n 's/.*"result":"\(0x[a-fA-F0-9]*\)".*/\1/p')"
if [[ -z "$CHAIN_HEX" ]]; then
  echo "[chain-security-check] AVISO: no se pudo leer eth_chainId desde RPC"
  exit 0
fi

CHAIN_DEC=$((16#${CHAIN_HEX#0x}))
echo "[chain-security-check] RPC chainId=$CHAIN_DEC"

EXP="${RESERVEX_CDK_CHAIN_ID:-${RESERVEX_CHAIN_ID:-}}"
if [[ -n "$EXP" && "$CHAIN_DEC" != "$EXP" ]]; then
  echo "[chain-security-check] AVISO: RPC chainId $CHAIN_DEC != env esperado $EXP"
fi

echo "[chain-security-check] OK (no destructivo)"
