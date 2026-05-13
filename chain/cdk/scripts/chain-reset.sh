#!/usr/bin/env bash
set -euo pipefail
ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/../../.." && pwd)"
bash "$ROOT/chain/cdk/scripts/chain-down.sh"
bash "$ROOT/chain/cdk/scripts/chain-up.sh"
