#!/usr/bin/env bash
# Dev only. Boots the association site type with kazahana. The association seed plus the kazahana settings
# of a members site (Sign in and Account links on, no session probe); --institutional also sets the
# institutional colour mode; --plain uses the seed as committed.
# Other arguments go to scripts/dev-site.sh (--serve, --shots DIR).
# Usage: themes/kazahana/dev/association-site.sh [--plain | --institutional] [--serve | --shots DIR]
set -euo pipefail
ROOT=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
cd "$ROOT"
seed=$(mktemp /tmp/kz-assoc-seed.XXXXXX); trap 'rm -f "$seed"' EXIT
mode=default
case "${1:-}" in --plain|--institutional) mode=${1#--}; shift ;; esac
if [ "$mode" = plain ]; then cp site-types/association/seed.json "$seed"
else python3 - site-types/association/seed.json "$seed" "$mode" <<'PY'
import json, sys
s = json.load(open(sys.argv[1]))
k = {"members_links": True, "members_session": False}
if sys.argv[3] == "institutional":
    k["color_mode"] = "institutional"
s["theme_settings"] = {"kazahana": k}
json.dump(s, open(sys.argv[2], "w"), indent=1)
PY
fi
DEV_SITE_SEED=$seed scripts/dev-site.sh association themes/kazahana "$@"
