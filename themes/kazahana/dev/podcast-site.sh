#!/usr/bin/env bash
# Dev only. Boots the podcast site type with kazahana (the theme's own dev seed is the publisher one).
# Other arguments go to scripts/dev-site.sh (--serve, --shots DIR).
# Usage: themes/kazahana/dev/podcast-site.sh [--serve | --shots DIR]
set -euo pipefail
ROOT=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
cd "$ROOT"
DEV_SITE_SEED=site-types/podcast/seed.json exec scripts/dev-site.sh podcast themes/kazahana "$@"
