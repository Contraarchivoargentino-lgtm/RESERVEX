#!/usr/bin/env bash
# Imprime la URL del RPC L2 del enclave Kurtosis probando nombres típicos
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
# (op-reth vs cdk-erigon / zkevm según versión del pack).
set -euo pipefail

ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"

# "servicio" "puerto_kurtosis"
LINES=(
  "cdk-erigon-rpc-001 rpc"
  "op-el-1-op-reth-op-node-001 rpc"
  "op-el-1-op-reth-op-node-001 http"
  "zkevm-node-rpc-001 http-rpc"
  "zkevm-node-rpc-001 rpc"
  "cdk-erigon-sequencer-001 rpc"
  "sequencer-001 rpc"
)

for line in "${LINES[@]}"; do
  # shellcheck disable=SC2086
  set -- $line
  svc="$1"
  port="$2"
  if url=$(kurtosis port print "$ENCLAVE" "$svc" "$port" 2>/dev/null); then
    printf '%s\n' "$url"
    exit 0
  fi
done

echo "No se encontró RPC L2 automáticamente para enclave=$ENCLAVE." >&2
echo "Ejecutá: kurtosis enclave inspect $ENCLAVE" >&2
echo "Y definí manualmente RESERVEX_CDK_L2_RPC_URL / RESERVEX_CDK_L2_RPC_SERVICE / RESERVEX_CDK_L2_RPC_PORT" >&2
exit 1
