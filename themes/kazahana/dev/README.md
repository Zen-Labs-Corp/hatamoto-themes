Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`,
  `publisher`).

## Dev seed

`seed.json` is the publisher seed with the home page's builder sections
emptied and its text blanked (the engine would otherwise keep its welcome
hero and text), `show_intro` on, `members_links` on, `members_session` off,
`drop_cap` off and `most_read` on `views`. The shots and the registry
screenshot show the theme's own front page (nameplate, lead story, most
read, post list with the inline subscribe, side rail) and the Sign in and
Account links. `members_session` is off because the dev site has no members
plugin, so `/p/members/session` would answer 404 and fail the browser
checks; `test-qa-fixes-2.mjs` covers the signed-in header with a stubbed
endpoint.
The photos are the publisher seed's: `scripts/dev-site.sh` passes
`SEED_MEDIA_DIR=site-types/publisher` (a theme folder holds no symlinks).
Regenerate the base:

```sh
jq '.pages |= map(if .home then .sections = [] | .attributes = {"content": ""} else . end)
    | .theme_settings = {"kazahana": {"show_intro": true, "members_links": true, "members_session": false, "drop_cap": false, "most_read": "views"}}' \
  site-types/publisher/seed.json > themes/kazahana/dev/seed.json
```

The rest is edited by hand after that: the first post carries two footnotes,
a pull quote, a table, a list and a rule (they feed the margin notes in
`assets/js/kazahana-notes.js`) and three comments with an owner reply; the
`start` menu has three post links; the `subscribe`, `signin`, `welcome`,
`account`, `authors` and `support` pages are plain text pages, each also in
`shots`. `publisher-fixture.html` stands in for the members plugin's markup
and the gate card on those pages.

## Tests

- `test-qa-fixes.mjs`: checks for the 1.2.1 fixes (gate links, Save for
  later, share row). `node themes/kazahana/dev/test-qa-fixes.mjs [f3 f5 f16 version]`
  reads the templates; add `--base http://127.0.0.1:PORT` against
  `scripts/dev-site.sh publisher themes/kazahana --serve` for the rendered checks.
- `test-qa-fixes-2.mjs`: checks for the 1.2.2 fixes (Free / Paid / Members
  tags, home order, signed-in header) and the margin notes script (l30). `node themes/kazahana/dev/test-qa-fixes-2.mjs [l22 l23 l24 l25 l210 l30]`;
  add `--base http://127.0.0.1:PORT` for the rendered checks, including the
  header swap against a stubbed `/p/members/session`.

## Gate render harness

The gate section only renders with an access provider plugin, which the dev
site does not install. `gate-render/main.go` (stdlib only, no `go.mod`)
parses `partials/*.html` and `sections/*.html` with stub template funcs and
executes `section-members_gate` (or `kz-home-intro`) on the JSON cases in
`gate-cases.json`; whole numbers are converted to `int`, as core passes them.

```sh
go run themes/kazahana/dev/gate-render/main.go themes/kazahana \
  themes/kazahana/dev/gate-cases.json /tmp/kzg
```

Each case lands in `/tmp/kzg/<name>.html`; a failing case is reported and the
exit code is 1. `gate-golden/` holds the 1.3.0 gate output, which the fallback
(no plans, members level, malformed data) must keep byte for byte.
