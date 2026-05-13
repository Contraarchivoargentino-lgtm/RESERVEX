#!/usr/bin/env bash
# Apple Silicon: las imágenes CDK suelen ser solo linux/amd64; Kurtosis hace pull sin --platform y falla.
# Este script pre-descarga con --platform linux/amd64.
# Lista alineada a `kurtosis run --dependencies ... params-native-gas.yml` (actualizar si cambian tags).
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"

PLAT="${PREPULL_PLATFORM:-linux/amd64}"

IMAGES=(
  "badouralix/curl-jq"
  "ethereum/client-go:v1.17.2"
  "ethpandaops/ethereum-genesis-generator:5.3.5"
  "europe-west2-docker.pkg.dev/prj-polygonlabs-devtools-dev/public/agglayer-contracts:v11.0.0"
  "europe-west2-docker.pkg.dev/prj-polygonlabs-devtools-dev/public/agglayer-dashboard:v4fixed"
  "europe-west2-docker.pkg.dev/prj-polygonlabs-devtools-dev/public/agglayer:0.4.4-remove-agglayer-prover"
  "europe-west2-docker.pkg.dev/prj-polygonlabs-devtools-dev/public/agglogger:bf1f8c1"
  "europe-west2-docker.pkg.dev/prj-polygonlabs-devtools-dev/public/toolbox:0.0.12"
  "ghcr.io/0xpolygon/cdk-data-availability:0.0.13"
  "ghcr.io/0xpolygon/cdk-erigon:v2.61.24"
  "ghcr.io/0xpolygon/cdk:0.5.4"
  "ghcr.io/0xpolygon/zkevm-bridge-service:v0.6.4-RC2"
  "ghcr.io/0xpolygon/zkevm-pool-manager:0.1.3"
  "ghcr.io/agglayer/aggkit-prover:1.9.2"
  "ghcr.io/agglayer/e2e:dda31ee"
  "hermeznetwork/zkevm-prover:v8.0.0-RC16-fork.12"
  "postgres:17.6"
  "protolambda/eth2-val-tools:latest"
  "sigp/lighthouse:v8.1.3"
)

pull_one() {
  local img="$1"
  local n=0
  while [[ $n -lt 3 ]]; do
    if docker pull --platform "$PLAT" "$img"; then
      return 0
    fi
    n=$((n + 1))
    echo "    reintentando ($n/3) $img" >&2
    sleep $((n * 5))
  done
  return 1
}

echo "==> Pre-pull ${#IMAGES[@]} imágenes para plataforma $PLAT (puede tardar mucho la primera vez)"
for img in "${IMAGES[@]}"; do
  echo "    pulling $img"
  pull_one "$img"
done
echo "==> Listo pre-pull CDK native-gas (amd64)"
