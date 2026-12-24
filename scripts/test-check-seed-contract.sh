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
 {"slug":"thing","name":"Thing","description":"A thing.","like":"post","settings":{"url_pattern":"/things/{slug}"},
  "schema":{"type":"object","required":["b","a"],"x-hm-order":["a","b"],
   "properties":{"a":{"type":"string"},"b":{"type":"number"}}}},
 {"slug":"other","name":"Other","like":"post","settings":{},"schema":{"type":"object","properties":{}}}
],"forms":[
 {"slug":"hello","name":"Hello","fields":[{"id":"n","type":"text","name":"n","label":"Name"}],"settings":{"a":1}}
]}
JSON
cat >"$tmp/base-contract.json" <<'JSON'
{"slug":"thing","name":"Thing","description":"A thing.","settings":{"url_pattern":"/things/{slug}"},
 "schema":{"x-hm-order":["a","b"],"properties":{"b":{"type":"number"},"a":{"type":"string"}},
  "required":["a","b"],"type":"object"}}
JSON

cat >"$tmp/base-form.json" <<'JSON'
{"settings":{"a":1},"fields":[{"label":"Name","name":"n","type":"text","id":"n"}],"name":"Hello","slug":"hello"}
JSON

# reset: fresh fixture seed + contract; mutate <jq filter> [seed|contract]
reset() {
  cp "$tmp/base-seed.json" "$tmp/types/fx/seed.json"
  rm -f "$tmp"/c/*.json
  cp "$tmp/base-contract.json" "$tmp/c/thing.json"
  rm -rf "$tmp/f"
  mkdir "$tmp/f"
  cp "$tmp/base-form.json" "$tmp/f/hello.json"
}
mutate() {
  local f=$tmp/types/fx/seed.json
  [[ ${2:-seed} == contract ]] && f=$tmp/c/thing.json
  [[ ${2:-seed} == form ]] && f=$tmp/f/hello.json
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
expect seed-only-type-skipped 0 "^OK thing" fx "$tmp/c"

reset
mutate '.schemas[0].description="Other."'
expect description-differs 1 "A thing" fx "$tmp/c"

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

reset
expect missing-seed 2 "no seed" nofx "$tmp/c"

reset
echo '{not json' >"$tmp/c/thing.json"
expect malformed-contract 2 "bad json: .*thing.json" fx "$tmp/c"

reset
echo '{not json' >"$tmp/types/fx/seed.json"
expect malformed-seed 2 "bad json: .*seed.json" fx "$tmp/c"

reset
mutate '.schema.required="a"' contract
mutate '.schemas[0].schema.required="a"'
expect jq-failure-not-ok 1 "FAIL thing: jq failed" fx "$tmp/c"

reset
expect forms-equal 0 "^OK form hello" fx "$tmp/c" "$tmp/f"

reset
mutate '.fields[0].label="Full name"' form
expect forms-field-differs 1 "@@" fx "$tmp/c" "$tmp/f"

reset
jq '.slug="ghost"' "$tmp/base-form.json" >"$tmp/f/ghost.json"
expect forms-not-seeded 1 "form ghost: in the contract" fx "$tmp/c" "$tmp/f"

reset
expect missing-forms-dir 2 "no forms dir" fx "$tmp/c" "$tmp/nope"

reset
mutate 'del(.forms)'
expect two-args-ignore-forms 0 "" fx "$tmp/c"
