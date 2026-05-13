#!/usr/bin/env bash
set -euo pipefail
export PATH="/opt/homebrew/bin:/usr/local/bin:/usr/bin:/bin:$PATH"
ENCLAVE="${KURTOSIS_ENCLAVE:-reservex-cdk}"
kurtosis enclave stop "$ENCLAVE" 2>/dev/null || true
kurtosis enclave rm -f "$ENCLAVE" 2>/dev/null || kurtosis enclave rm "$ENCLAVE" 2>/dev/null || true
echo "Enclave $ENCLAVE detenida/eliminada (si existía)."
