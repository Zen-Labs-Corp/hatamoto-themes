Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`, `publisher`, `realty`, `studio`, `retail`, `salon`, `charity`).

## Omotenashi dev checks

`dev/site-type` is `charity` (the type ships in `site-types/charity`), so the theme needs
no `dev/seed.json` of its own. Run everything below from the repo root.

- Light shots and browser checks: `scripts/check.sh themes/omotenashi --screenshot --shots build/shots/omotenashi`.
- Dark shots: start the site with `scripts/dev-site.sh charity themes/omotenashi --serve`,
  then `node themes/omotenashi/dev/shoot-dark.mjs http://127.0.0.1:<port> build/shots/omotenashi-dark`
  (home, cause, campaign, report, role, donate at 1440 and 390).
- Plugin present: the theme ships empty fallbacks for the plugin partials it calls; a
  plugin's own partial must replace them. With the site above running, pack a plugin that
  ships a partial (for example share-buttons, built from its repository) with
  `hatamoto plugin pack <dir> --out F.hmp`, install it with
  `hatamoto package install F.hmp --source dev --dev --confirm --grant settings` (run inside the
  dev site's working directory with its `DATABASE_URL` and `HATAMOTO_DATA`), and open
  `/donate/thanks` and a campaign: the share links must appear inside `.om-share`. Without
  the plugin the same pages answer 200 and print nothing there.
- Header button flip: set the theme settings `{"header_cta_label":"Give","header_cta_url":"/give"}`
  (Admin > Theme settings, or a temporary seed copy outside the repo, key `theme_settings`);
  the button in the header, desktop and mobile, relabels and relinks with no template edit.
  A menu item whose link equals the button link is left out of the nav.
- No other site type: `scripts/dev-site.sh business themes/omotenashi --shots build/shots/omotenashi-business`.
