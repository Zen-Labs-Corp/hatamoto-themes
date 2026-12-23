Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, design
  system, palette, fonts, signature details, settings).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`).
- `media/`: the photos (from Pexels, see `media/CREDITS.md`) and the five demo
  logos used by `seed.json`. The theme itself never loads another host.
- `seed.json` also holds the service detail page, served at `/finance-foundations`, which
  has its own screenshot in the check run.
- `seed-trades.json`: the trades site type plus a page and entry sections that use the 2.1.0 trades sections; run `DEV_SITE_SEED=themes/hearth/dev/seed-trades.json scripts/dev-site.sh trades themes/hearth --shots build/shots/hearth-trades`.
