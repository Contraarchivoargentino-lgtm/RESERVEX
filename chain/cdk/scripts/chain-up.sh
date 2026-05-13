#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
# Imágenes CDK/Agglayer: en Apple Silicon suele hacer falta emulación amd64.
if [[ "$(uname -s 2>/dev/null)" == "Darwin" && "$(uname -m 2>/dev/null)" == "arm64" ]]; then
  export DOCKER_DEFAULT_PLATFORM="${DOCKER_DEFAULT_PLATFORM:-linux/amd64}"
fi
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"
export KURTOSIS_ENCLAVE="$ENCLAVE"

# Prioridad:
# 1) RESERVEX_CDK_PARAMS_FILE=ruta/absoluta/o/relativa.yml
# 2) RESERVEX_CDK_PROFILE=native-gas → params-native-gas.yml (gas_token_enabled + cdk-erigon; ver docs/RXG_NATIVE_GAS.md)
# 3) RESERVEX_CDK_WITH_EXPLORER=0 → params-core.yml
# 4) default → params.yml (+ Blockscout si está en additional_services)
PROFILE="${RESERVEX_CDK_PROFILE:-}"
CUSTOM_FILE="${RESERVEX_CDK_PARAMS_FILE:-}"
if [[ -n "$CUSTOM_FILE" ]]; then
  if [[ "$CUSTOM_FILE" != /* ]]; then
    PARAMS_FILE="$ROOT/$CUSTOM_FILE"
  else
    PARAMS_FILE="$CUSTOM_FILE"
  fi
elif [[ "$PROFILE" == "native-gas" ]]; then
  PARAMS_FILE="$ROOT/chain/cdk/params-native-gas.yml"
elif [[ "${RESERVEX_CDK_WITH_EXPLORER:-1}" == "0" ]]; then
  PARAMS_FILE="$ROOT/chain/cdk/params-core.yml"
else
  PARAMS_FILE="$ROOT/chain/cdk/params.yml"
fi

if [[ ! -f "$PARAMS_FILE" ]]; then
  echo "ERROR: no existe params file: $PARAMS_FILE" >&2
  exit 1
fi

# Apple Silicon + gas nativo: Kurtosis hace pull sin --platform; las imágenes CDK suelen ser solo amd64.
if [[ "$(uname -m 2>/dev/null)" == "arm64" && "$PARAMS_FILE" == *params-native-gas*.yml ]] && [[ "${RESERVEX_CDK_SKIP_PREPULL:-0}" != "1" ]]; then
  echo "==> ARM64: pre-pull de imágenes CDK con plataforma linux/amd64 (omitir con RESERVEX_CDK_SKIP_PREPULL=1)"
  bash "$ROOT/chain/cdk/scripts/prepull-cdk-native-gas-amd64.sh"
fi

echo "==> Kurtosis: levantando CDK enclave=$ENCLAVE (requiere Kurtosis CLI + Docker)"
echo "==> Params: $PARAMS_FILE"
if [[ -n "${RESERVEX_CDK_KURTOSIS_PKG:-}" ]]; then
  echo "==> Package: $RESERVEX_CDK_KURTOSIS_PKG"
  kurtosis run --enclave "$ENCLAVE" --args-file "$PARAMS_FILE" "$RESERVEX_CDK_KURTOSIS_PKG"
else
  kurtosis run --enclave "$ENCLAVE" --args-file "$PARAMS_FILE" github.com/0xPolygon/kurtosis-cdk
fi
echo "==> Listo. Ejecutá: make chain-status"
echo "==> Gas token L1 (si aplica): bash chain/cdk/scripts/print-gas-token-l1.sh"
