#!/usr/bin/env bash
# Compare a site type's seeded content types with a plugin's contract reference files.
#   scripts/check-seed-contract.sh <site-type> <contract-dir>
# For every <contract-dir>/<slug>.json ({slug,name,description,schema,settings}) the seed must
# have a schemas[] item with that slug whose description, schema.properties, schema.required (sorted),
# schema["x-hm-order"] and settings equal the contract's (normalised with jq -S).
# Seed schemas without a contract file are skipped.
# Exit 0 equal, 1 mismatch (diff printed), 2 usage or unreadable JSON.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
die() { echo "check-seed-contract: $*" >&2; exit 2; }
(($# == 2)) || die "usage: scripts/check-seed-contract.sh <site-type> <contract-dir>"
seed=${SITE_TYPES_DIR:-$ROOT/site-types}/$1/seed.json # SITE_TYPES_DIR only for the self-test
[[ -f $seed ]] || die "no seed: site-types/$1/seed.json"
[[ -d $2 ]] || die "no contract dir: $2"
shopt -s nullglob
files=("$2"/*.json)
((${#files[@]})) || die "no *.json in $2"
norm='{description: (.description // ""), properties: (.schema.properties // {}), required: ((.schema.required // []) | sort),
       order: (.schema["x-hm-order"] // []), settings: (.settings // {})}'
jq -e . "$seed" >/dev/null 2>&1 || die "bad json: $seed"
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
rc=0
for f in "${files[@]}"; do
  jq -e . "$f" >/dev/null 2>&1 || die "bad json: $f"
  slug=$(jq -r '.slug // empty' "$f")
  [[ $slug ]] || slug=$(basename "$f" .json)
  if ! jq -e --arg s "$slug" 'any(.schemas[]?; .slug == $s)' "$seed" >/dev/null; then
    echo "FAIL $slug: in the contract, not in the seed"
    rc=1
    continue
  fi
  jq -S "$norm" "$f" >"$tmp/contract" || { echo "FAIL $slug: jq failed on $f"; rc=1; continue; }
  jq -S --arg s "$slug" ".schemas[] | select(.slug == \$s) | $norm" "$seed" >"$tmp/seed" ||
    { echo "FAIL $slug: jq failed on $seed"; rc=1; continue; }
  if d=$(diff -u --label "contract/$slug.json" --label "seed $slug" "$tmp/contract" "$tmp/seed"); then
    echo "OK $slug"
  else
    echo "FAIL $slug"
    echo "$d"
    rc=1
  fi
done
exit $rc
