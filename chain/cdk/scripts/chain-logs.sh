#!/usr/bin/env bash
set -euo pipefail
ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"
kurtosis enclave logs "$ENCLAVE" 2>/dev/null || kurtosis engine logs
