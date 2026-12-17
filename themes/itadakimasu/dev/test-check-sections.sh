#!/usr/bin/env bash
# Dev only. Proves check-sections.sh passes on the theme and fails, naming the type, on an unknown one.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
"$here/check-sections.sh" >/dev/null || { echo "FAIL: the theme itself does not pass"; exit 1; }
tmp=$(mktemp -d); trap 'rm -rf "$tmp"' EXIT
cp -r "$here/.." "$tmp/theme"
printf '{{template "section-dispatch" dict "Type" "no_such_section" "Content" (dict)}}\n' > "$tmp/theme/partials/bad.html"
out=$("$here/check-sections.sh" "$tmp/theme" || true)
grep -q 'no_such_section' <<<"$out" || { echo "FAIL: unknown type not named: $out"; exit 1; }
if "$here/check-sections.sh" "$tmp/theme" >/dev/null; then echo "FAIL: exit 0 on unknown type"; exit 1; fi
printf '{{template "section-dispatch" dict "Type" $t "Content" (dict)}}\n' > "$tmp/theme/partials/bad.html"
if "$here/check-sections.sh" "$tmp/theme" >/dev/null; then echo "FAIL: exit 0 on non-literal type"; exit 1; fi
echo "ok: check-sections.sh passes the theme and fails on bad types"
