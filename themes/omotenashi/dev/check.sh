#!/usr/bin/env bash
# Placeholder regression: the rule exists and its colour clears 4.5:1, light and dark.
set -euo pipefail
cd "$(dirname "$0")/.."
node dev/check-placeholder.mjs
