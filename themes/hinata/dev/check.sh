#!/usr/bin/env bash
# Accessibility regression: contrast from the CSS custom properties, and the
# rules that must exist (skip link, placeholders, pill colours, control borders).
set -euo pipefail
cd "$(dirname "$0")/.."
node dev/check-a11y.mjs
