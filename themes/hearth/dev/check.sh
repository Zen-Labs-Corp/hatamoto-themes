#!/usr/bin/env bash
# Theme checks run by scripts/check.sh (argument: shots dir, unused).
set -euo pipefail
cd "$(dirname "$0")"
node check-callbar-popups.mjs
