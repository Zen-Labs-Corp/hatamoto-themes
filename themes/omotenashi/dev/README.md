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

## Museum

`dev/site-type` stays `charity`, so `scripts/check.sh` runs only the charity seed. The museum
layouts are checked by hand against the museum site type (`site-types/museum`); run from the repo root:

- Light shots and browser checks: `scripts/dev-site.sh museum themes/omotenashi --shots build/shots/omotenashi-museum`.
  The seed's theme settings include `book_url`; with it empty the phone bar and the footer hours are absent.
- Dark shots: start the site with `scripts/dev-site.sh museum themes/omotenashi --serve`, then
  `node themes/omotenashi/dev/shoot-dark.mjs http://127.0.0.1:<port> build/shots/omotenashi-museum-dark`
  (the script's page list is charity's; edit a local copy for museum paths).
- Plugin looks: the seeder installs no plugin, so `node themes/omotenashi/dev/shoot-fixtures.mjs http://127.0.0.1:<port> build/shots/omotenashi-fixtures`
  swaps the templates of `tickets-fixture.html`, `cart-fixture.html` and `members-fixture.html` into seed pages
  and shoots them at 1440 and 390. Re-copy the fixtures when a plugin's markup changes.
- Charity must not change (before and after): check out the baseline (the last release, `0.2.0`) in a second
  worktree, run `scripts/dev-site.sh charity themes/omotenashi --shots build/shots/omo-before` there and
  `... --shots build/shots/omo-after` here on the same calendar day (the seed's dates are relative), then
  `node themes/omotenashi/dev/shot-diff.mjs <before-dir> <after-dir>`. Repeat with `shoot-dark.mjs` for dark. To compare
  the HTML, `curl` each shot path of both running sites, drop the stylesheet hash and the CSRF values, and `diff`.

## Parish

`dev/site-type` stays `charity`; the parish layouts and sections are checked against the parish site
type (`site-types/parish`) with a derived seed (green accent, header button "Give", notice off, a
sermon with audio and one with a video link). Run from the repo root:

- `python3 themes/omotenashi/dev/parish-seed.py /tmp/omo-parish && DEV_SITE_SEED=/tmp/omo-parish/seed.json scripts/dev-site.sh parish themes/omotenashi --shots build/shots/omotenashi-parish`
  (every shot path of the site type must answer; `/nope` is the 404).
- Light and dark, 1440 and 390, plus the week board: start the site with the same seed and `--serve`, then
  `node themes/omotenashi/dev/shoot-parish.mjs http://127.0.0.1:<port> build/shots/omotenashi-parish-x`.
  The seeder installs no plugin, so `parish-fixture.html` (the event calendar's week markup) is swapped into the
  footer box and into `/times`. Re-copy it when the plugin's markup changes.
- Charity and museum must not change: same before/after procedure as above (`shot-diff.mjs`), light and with
  `shoot-dark.mjs` (it also shoots the two cause pages without a photo).
