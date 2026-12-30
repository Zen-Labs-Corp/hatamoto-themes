#!/usr/bin/env bash
# Accessibility regression (static, no server): contrast from the CSS custom
# properties and the rules and markup the fixes rely on.
set -euo pipefail
cd "$(dirname "$0")/.."
node dev/check-a11y.mjs
