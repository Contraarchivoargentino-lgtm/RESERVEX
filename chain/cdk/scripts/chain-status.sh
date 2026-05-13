#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"
echo "=== Enclave: $ENCLAVE ==="
kurtosis enclave inspect "$ENCLAVE" || true
RPC_VAR="${RESERVEX_CDK_L2_RPC_SERVICE:-}"
PORT_NAME="${RESERVEX_CDK_L2_RPC_PORT:-}"
echo ""
RPC_URL=""
if [[ -n "$RPC_VAR" && -n "$PORT_NAME" ]]; then
  echo "L2 RPC (override RESERVEX_CDK_L2_RPC_SERVICE / _PORT):"
  RPC_URL=$(kurtosis port print "$ENCLAVE" "$RPC_VAR" "$PORT_NAME" 2>/dev/null || true)
  echo "${RPC_URL:-"(falló kurtosis port print)"}"
else
  echo "L2 RPC (auto op-reth o cdk-erigon):"
  if RPC_URL=$(bash "$ROOT/chain/cdk/scripts/print-l2-rpc.sh" 2>/dev/null); then
    echo "$RPC_URL"
  else
    echo "(No automático. Corré: kurtosis enclave inspect $ENCLAVE)"
  fi
fi

if [[ -n "${RPC_URL:-}" ]] && command -v cast >/dev/null 2>&1; then
  echo ""
  cid=$(cast chain-id --rpc-url "$RPC_URL" 2>/dev/null || true)
  echo "chainId (cast): ${cid:-"(error)"}"
fi

echo ""
echo "Gas token L1 (perfil native-gas): bash chain/cdk/scripts/print-gas-token-l1.sh"
