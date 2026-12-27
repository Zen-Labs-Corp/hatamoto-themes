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
a pull quote, a table, a list and a rule, and three comments with an owner reply; the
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
  tags, home order, signed-in header) and the 1.4 markup. `node themes/kazahana/dev/test-qa-fixes-2.mjs [l22 l23 l24 l25 l210 l30]`;
  add `--base http://127.0.0.1:PORT` for the rendered checks, including the
  header swap against a stubbed `/p/members/session`.
- `test-courses.mjs`: renders the course helpers through `gate-render` with
  `courses-cases.json` and checks when the course stylesheet is linked.
  `node themes/kazahana/dev/test-courses.mjs` (needs Go).
- `shoot-courses.mjs`: browser checks of the course pages, see Courses below.
- `test-association.mjs`: renders `kz-assoc-css` through `gate-render` with
  `association-cases.json` (when the association stylesheet is linked and when it
  prints nothing) and guards the resource layouts and `association.css`.
  `node themes/kazahana/dev/test-association.mjs` (needs Go).
- `shoot-association.mjs`: browser checks of the association pages, see Association below.
- `podcast-site.sh [--serve | --shots DIR]`: the podcast site type with this theme.
- `test-podcast.mjs`: renders the podcast helpers (stylesheet hook, player, episode media for episodes with and without a type, season chips,
  listen links) through `gate-render` with `podcast-cases.json` and guards the episode layout source, the player speeds,
  the form contrast rules and the bundle.
  `node themes/kazahana/dev/test-podcast.mjs` (needs Go).
- `shoot-podcast.mjs`: browser checks of the podcast pages, see Podcast below.

## Courses

The course pages need the members plugin's courses, which the dev site does
not install, so they are checked in two ways.

- `courses-site.sh [--plain] [--serve | --shots DIR]` boots the `courses`
  site type with this theme (the seed plus Sign in and Account links on, no
  session probe; `--plain` uses the seed as committed). Every seed page must
  answer; it checks the list, course, lesson, enrol, account and certificate
  pages the theme renders itself.
- `courses-fixture.html` holds the plugin's markup, one `<template>` per
  scene: the contract's markup skeletons (`a-*`) and the real output of the
  members plugin's sections (`r-*`). `shoot-courses.mjs <base> <outdir>`
  (run against `courses-site.sh --serve`) inserts them into the seed pages,
  shoots light and dark at 1440 and 390, probes contrast, focus and overflow,
  checks the DOM order and the sticky outline rail, the phone outline (visible,
  no empty disclosure, without JavaScript), and that the certificate prints on one A4 page.
- `courses-cases.json` and `test-courses.mjs`: the course stylesheet helper
  through `gate-render`.
- `snapshot-html.mjs <base> <seed.json> <outdir>` saves the normalised HTML
  of every shots page. To prove the publisher and podcast pages did not
  change: (1) check out the base commit in a worktree; (2) serve
  `scripts/dev-site.sh publisher themes/kazahana --serve` there and
  snapshot it; (3) repeat on the branch; (4) `diff -r` the two folders, which
  must be empty; (5) run a base against base control first to see what needs
  normalising.

`scripts/check.sh` only runs the publisher site type; the courses checks are
run by hand with the commands above.

## Podcast

Run `themes/kazahana/dev/podcast-site.sh --serve`, then
`node themes/kazahana/dev/shoot-podcast.mjs http://127.0.0.1:PORT build/shots/kazahana-podcast-dark`. It shoots every seed
page in dark at 1440 and 390 and checks the CSP header, the keyboard order and speed cycle of the player, the audio name, the page
without JavaScript, the `#transcript` hash, the paid episode without access, guest and season pages, the home sections, the copy button, and the form field, help text and invalid state contrast on `/be-a-guest` in light and dark at 1440
and 390. Light shots: `podcast-site.sh --shots DIR`.

## Association

The association pages (member directory and profile, dues with the invoice form, the account listing and renewal,
event blocks, resources) need the members and event plugins, which the dev site does not install. They are checked
with `association-fixture.html`: each `r-*` template is the plugins' own markup with invented data.

- `association-site.sh [--plain | --institutional] [--serve | --shots DIR]`: the association site type with kazahana,
  members links on and the session probe off. `--institutional` also sets `color_mode` to `institutional`; `--plain`
  uses the seed as committed. Other arguments go to `scripts/dev-site.sh`.
- Fixture ids: `directory`, `directory-empty`, `directory-locked`, `profile`, `profile-hidden`, `profile-not-listed`,
  `dues`, `dues-error`, `account`, `account-lapsed`, `event-card`, `event-details`, `tickets`.
- `shoot-association.mjs <base> <outdir>`: every fixture inside a seed page and every seed page plain, light and dark
  (through the header toggle), 1440 and 390 wide. Fails on console errors, overflow at 390, a focus outline under 2px,
  text under AA contrast (body text under 7:1 in the institutional mode), a form control under 44px, and a directory or
  invoice form that needs JavaScript. Run it twice: against `association-site.sh --serve` and against
  `association-site.sh --institutional --serve`. `ONLY=directory,dues` re-shoots some fixtures; `AXE_JS` adds axe.
- `test-association.mjs`: the stylesheet hook cases and source guards.
- Regression (publisher, podcast and courses pages must not change): run `snapshot-html.mjs` over the publisher dev
  site and over `courses-site.sh --serve` on the base commit and on the branch, and `diff -r` the two folders (run base
  against base first as a control); render `gate-cases.json` through `gate-render` before and after and diff.
- The resource file row is shown only when the page is public or the body carries the granted-reader wrapper, so a
  gated resource without a cut never shows Download, even to members.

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
