Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json`: replaces `site-types/realty/seed.json` for this theme in
  `scripts/dev-site.sh`. It is that seed plus home sections (search hero, featured
  homes, valuation band, reviews band), a fees page with tables, and a valuation page.
  Format: `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against (`realty`).
- `shoot-extra.mjs`: dark-mode and JavaScript-off shots of every seed page at 1440 and 390
  wide, failing on console errors, wrong status, horizontal overflow, a missing gallery list,
  contact link or search form. Start the site, then run it:

```sh
scripts/dev-site.sh realty themes/hinata --serve
node themes/hinata/dev/shoot-extra.mjs http://127.0.0.1:<port> build/shots/hinata-extra
```
