#!/usr/bin/env bash
# Dev only. Fails when a template dispatches a section type that is neither a
# theme section (sections/<x>.html) nor listed in plugin-sections.txt: the
# engine renders nothing for an unknown type, silently.
# Usage: themes/itadakimasu/dev/check-sections.sh [theme-dir]
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
theme=$(cd "${1:-$here/..}" && pwd)
fail=0
known=" $(awk '!/^#/ && NF==2 {print $2}' "$here/plugin-sections.txt" | tr '\n' ' ') "
for f in "$theme"/sections/*.html; do [ -e "$f" ] && known+="$(basename "$f" .html) "; done
while IFS= read -r hit; do
  file=${hit%%:*}; rest=${hit#*:}; line=${rest%%:*}; text=${rest#*:}
  while IFS= read -r call; do
    if [[ $call =~ \"Type\"\ \"([A-Za-z0-9_-]+)\" ]]; then
      t=${BASH_REMATCH[1]}
      case "$known" in *" $t "*) ;; *) echo "FAIL $file:$line: unknown section type \"$t\""; fail=1 ;; esac
    else
      echo "FAIL $file:$line: cannot read type of section-dispatch call"; fail=1
    fi
  done < <(grep -o 'template "section-dispatch"[^}]*' <<<"$text")
done < <(grep -rn 'template "section-dispatch"' "$theme/layouts" "$theme/partials" "$theme/sections" 2>/dev/null || true)
[ "$fail" = 0 ] && echo "ok: every dispatched section type is known"
exit "$fail"
