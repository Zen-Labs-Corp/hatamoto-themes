#!/usr/bin/env bash
# Compare a site type's seeded content types with a plugin's contract reference files.
#   scripts/check-seed-contract.sh <site-type> <contract-dir> [<forms-dir>]
# For every <contract-dir>/<slug>.json ({slug,name,description,schema,settings}) the seed must
# have a schemas[] item with that slug whose description, schema.properties, schema.required (sorted),
# schema["x-hm-order"] and settings equal the contract's (normalised with jq -S).
# Seed schemas without a contract file are skipped.
# With <forms-dir>, every <forms-dir>/*.json ({slug,name,fields,settings}) must equal the seed
# forms[] item with that slug (slug, name, fields, settings; normalised with jq -S).
# Exit 0 equal, 1 mismatch (diff printed), 2 usage or unreadable JSON.
set -euo pipefail
ROOT=$(cd "$(dirname "$0")/.." && pwd)
die() { echo "check-seed-contract: $*" >&2; exit 2; }
(($# == 2 || $# == 3)) || die "usage: scripts/check-seed-contract.sh <site-type> <contract-dir> [<forms-dir>]"
seed=${SITE_TYPES_DIR:-$ROOT/site-types}/$1/seed.json # SITE_TYPES_DIR only for the self-test
[[ -f $seed ]] || die "no seed: site-types/$1/seed.json"
[[ -d $2 ]] || die "no contract dir: $2"
[[ -z ${3:-} || -d ${3:-} ]] || die "no forms dir: $3"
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
if [[ -n ${3:-} ]]; then
  fnorm='{slug, name, fields: (.fields // []), settings: (.settings // {})}'
  forms=("$3"/*.json)
  ((${#forms[@]})) || die "no *.json in $3"
  for f in "${forms[@]}"; do
    jq -e . "$f" >/dev/null 2>&1 || die "bad json: $f"
    slug=$(jq -r '.slug // empty' "$f")
    [[ $slug ]] || slug=$(basename "$f" .json)
    if ! jq -e --arg s "$slug" 'any(.forms[]?; .slug == $s)' "$seed" >/dev/null; then
      echo "FAIL form $slug: in the contract, not in the seed"
      rc=1
      continue
    fi
    jq -S "$fnorm" "$f" >"$tmp/contract" || { echo "FAIL form $slug: jq failed on $f"; rc=1; continue; }
    jq -S --arg s "$slug" ".forms[] | select(.slug == \$s) | $fnorm" "$seed" >"$tmp/seed" ||
      { echo "FAIL form $slug: jq failed on $seed"; rc=1; continue; }
    if d=$(diff -u --label "contract/forms/$slug.json" --label "seed form $slug" "$tmp/contract" "$tmp/seed"); then
      echo "OK form $slug"
    else
      echo "FAIL form $slug"
      echo "$d"
      rc=1
    fi
  done
fi
exit $rc
