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
hero and text), `show_intro` off and `members_links` on, so the shots and the
registry screenshot show the theme's own front page (mast line, lead story,
section rows, signup band) and the Sign in and Account links.
The photos are the publisher seed's: `scripts/dev-site.sh` passes
`SEED_MEDIA_DIR=site-types/publisher` (a theme folder holds no symlinks).
Regenerate:

```sh
jq '.pages |= map(if .home then .sections = [] | .attributes = {"content": ""} else . end)
    | .theme_settings = {"kazahana": {"show_intro": false, "members_links": true}}' \
  site-types/publisher/seed.json > themes/kazahana/dev/seed.json
```

## Tests

- `test-qa-fixes.mjs`: checks for the 1.2.1 fixes (gate links, Save for
  later, share row). `node themes/kazahana/dev/test-qa-fixes.mjs [f3 f5 f16 version]`
  reads the templates; add `--base http://127.0.0.1:PORT` against
  `scripts/dev-site.sh publisher themes/kazahana --serve` for the rendered checks.
