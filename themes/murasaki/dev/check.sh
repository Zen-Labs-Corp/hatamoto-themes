#!/usr/bin/env bash
# Dark mode contrast regression: computes WCAG ratios from the CSS custom
# properties in the dark block of murasaki.css for several owner primaries.
set -euo pipefail
cd "$(dirname "$0")/.."
node dev/check-contrast.mjs
