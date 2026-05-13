#!/usr/bin/env bash
# Imprime URL HTTP de Blockscout si el servicio existe en la enclave CDK.
set -euo pipefail
ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"
for svc in blockscout-001 blockscout; do
  if kurtosis port print "$ENCLAVE" "$svc" http 2>/dev/null; then
    exit 0
  fi
done
echo "No se encontró puerto Blockscout. Inspeccioná: kurtosis enclave inspect $ENCLAVE" >&2
exit 1
