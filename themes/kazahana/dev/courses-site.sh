#!/usr/bin/env bash
# Dev only. Boots the courses site type with kazahana. The courses seed plus the kazahana settings of a
# members site (Sign in and Account links on, no session probe); --plain uses the seed as committed.
# Other arguments go to scripts/dev-site.sh (--serve, --shots DIR).
# Usage: themes/kazahana/dev/courses-site.sh [--plain] [--serve | --shots DIR]
set -euo pipefail
ROOT=$(git -C "$(dirname "${BASH_SOURCE[0]}")" rev-parse --show-toplevel)
cd "$ROOT"
seed=$(mktemp /tmp/kz-courses-seed.XXXXXX); trap 'rm -f "$seed"' EXIT
if [ "${1:-}" = --plain ]; then shift; cp site-types/courses/seed.json "$seed"
else python3 - site-types/courses/seed.json "$seed" <<'PY'
import json, sys
s = json.load(open(sys.argv[1]))
s["theme_settings"] = {"kazahana": {"members_links": True, "members_session": False}}
json.dump(s, open(sys.argv[2], "w"), indent=1)
PY
fi
DEV_SITE_SEED=$seed scripts/dev-site.sh courses themes/kazahana "$@"
