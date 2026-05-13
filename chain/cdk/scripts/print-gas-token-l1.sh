#!/usr/bin/env bash
# Intenta imprimir gasTokenAddress del rollup (modo native gas en CDK / Agglayer).
# Requiere enclave Kurtosis levantado con params que generen /opt/zkevm/create_rollup_parameters.json
# Ver docs/RXG_NATIVE_GAS.md
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
cd "$ROOT"

ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"

try_print() {
  local svc="$1"
  local out
  if ! out=$(kurtosis service exec "$ENCLAVE" "$svc" "cat /opt/zkevm/create_rollup_parameters.json" 2>/dev/null); then
    return 1
  fi
  # Kurtosis anteponer metadatos; se quita desde la primera línea JSON
  local addr
  addr=$(echo "$out" | tail -n +2 | head -c 50000 | jq -r '.gasTokenAddress // .gasToken // empty' 2>/dev/null || true)
  if [[ -n "$addr" && "$addr" != "null" ]]; then
    echo "$addr"
    return 0
  fi
  return 1
}

CANDIDATES=(
  contracts-001
  zkevm-contracts-001
  contracts-001--contracts-001
)

for svc in "${CANDIDATES[@]}"; do
  if try_print "$svc"; then
    exit 0
  fi
done

echo "No se pudo leer gasTokenAddress automáticamente." >&2
echo "Listá servicios con: kurtosis enclave inspect $ENCLAVE" >&2
echo "Buscá uno que ejecute el paso de despliegue de contratos y tenga /opt/zkevm/create_rollup_parameters.json" >&2
exit 1
