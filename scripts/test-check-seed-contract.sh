#!/usr/bin/env bash
# Self-test of scripts/check-seed-contract.sh with inline fixtures.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
CHECK=$ROOT/scripts/check-seed-contract.sh
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
export SITE_TYPES_DIR=$tmp/types
mkdir -p "$tmp/types/fx" "$tmp/c"

cat >"$tmp/base-seed.json" <<'JSON'
{"schemas":[
 {"slug":"thing","name":"Thing","like":"post","settings":{"url_pattern":"/things/{slug}"},
  "schema":{"type":"object","required":["b","a"],"x-hm-order":["a","b"],
   "properties":{"a":{"type":"string"},"b":{"type":"number"}}}},
 {"slug":"other","name":"Other","like":"post","settings":{},"schema":{"type":"object","properties":{}}}
]}
JSON
cat >"$tmp/base-contract.json" <<'JSON'
{"slug":"thing","name":"Thing","settings":{"url_pattern":"/things/{slug}"},
 "schema":{"x-hm-order":["a","b"],"properties":{"b":{"type":"number"},"a":{"type":"string"}},
  "required":["a","b"],"type":"object"}}
JSON

# reset: fresh fixture seed + contract; mutate <jq filter> [seed|contract]
reset() {
  cp "$tmp/base-seed.json" "$tmp/types/fx/seed.json"
  rm -f "$tmp"/c/*.json
  cp "$tmp/base-contract.json" "$tmp/c/thing.json"
}
mutate() {
  local f=$tmp/types/fx/seed.json
  [[ ${2:-seed} == contract ]] && f=$tmp/c/thing.json
  jq "$1" "$f" >"$f.new" && mv "$f.new" "$f"
}
fail() { echo "FAIL $1" >&2; exit 1; }

# expect <case> <exit code> [grep pattern in output] -- <args...>
expect() {
  local name=$1 want=$2 pat=$3 out rc=0
  shift 3
  out=$("$CHECK" "$@" 2>&1) || rc=$?
  [[ $rc == "$want" ]] || { echo "$out" >&2; fail "$name: exit $rc, want $want"; }
  if [[ -n $pat ]]; then grep -q -- "$pat" <<<"$out" || { echo "$out" >&2; fail "$name: no '$pat' in output"; }; fi
  echo "OK $name"
}

reset
expect equal 0 "" fx "$tmp/c"

reset
mutate '.schemas[0].schema.properties |= {b, a}'
mutate '.schemas[0].schema.required |= reverse'
expect key-order-insensitive 0 "" fx "$tmp/c"

reset
expect unmatched-seed-slug-skipped 0 "^OK thing" fx "$tmp/c"

reset
mutate '.schemas[0].schema.properties.a.type="integer"'
expect property-differs 1 "@@" fx "$tmp/c"

reset
mutate '.schemas[0].schema.required=["a"]'
expect required-differs 1 "@@" fx "$tmp/c"

reset
mutate '.schemas[0].schema["x-hm-order"]=["b","a"]'
expect order-differs 1 "@@" fx "$tmp/c"

reset
mutate '.schemas[0].settings.url_pattern="/x/{slug}"'
expect settings-differ 1 "@@" fx "$tmp/c"

reset
jq '.slug="ghost"' "$tmp/base-contract.json" >"$tmp/c/ghost.json"
expect contract-type-not-seeded 1 "ghost: in the contract" fx "$tmp/c"

reset
expect one-arg 2 "usage" fx
expect missing-contract-dir 2 "no contract dir" fx "$tmp/nope"
mkdir "$tmp/empty"
expect empty-contract-dir 2 "no \*.json" fx "$tmp/empty"
