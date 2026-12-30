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
  contact link or search form. It also checks that the realty layout still dispatches the mortgage
  estimate, one h1 per page and the 404 copy. Start the site, then run it:

```sh
scripts/dev-site.sh realty themes/hinata --serve
node themes/hinata/dev/shoot-extra.mjs http://127.0.0.1:<port> build/shots/hinata-extra
```

## Dealer variant

The car pages, the car search card and the dealer page blocks are checked on the `dealer`
site type, not on `realty`. The plugin and form markup a bare dev site cannot print lives in
`dealer-fixture.html`; `shoot-dealer.mjs` swaps it into the seed pages.

- `dealer-seed.mjs`: writes `build/dev/hinata-dealer-seed.json` from `site-types/dealer/seed.json`
  (home hero replaced by the car `search_hero`, featured cars, yellow accent, `accent_text: dark`,
  a kit-shaped `/terms` page whose first block is a content headline, an empty reviews band on the home).
  `--no-phone` writes `build/dev/hinata-dealer-nophone-seed.json` without a business phone.
  `--wa-only` writes `build/dev/hinata-dealer-waonly-seed.json` with the WhatsApp contact point but no phone.
- `dealer-fixture.html`: the structure of the listings search and results, the credit block, the
  credit statement and the core contact forms, with invented content. It is copied in shape:
  re-copy it whenever the plugin or core markup changes.
- `shoot-dealer.mjs`: light and dark shots at 1440 and 390 of every fixture and car page; fails on
  console errors and overflow, and checks the test drive fields and the home search with scripts
  off, no VIN or hidden registration in any page, the action bar, and one font size and weight in
  the credit block, plus its layout (one row per figure, figures right-aligned, controls in the theme
  font and 44px tall, statement last), at 390 and 1440. It also checks the in-page links (each target exists and is filled, no test drive
  link without the form), no mortgage estimate on a car, one h1 per page (`/terms` gets it from its
  first content headline), empty bands hidden, the stock count equal to the grid, and the 404 copy. At 390 it
  also fails on an alert box, List, feed or card title control under 24px tall, an enquiry or finance name, email or
  phone field without its autocomplete token, and (forced colours on) a ticked choice chip that looks like an unticked one.

```sh
node themes/hinata/dev/dealer-seed.mjs
DEV_SITE_SEED=build/dev/hinata-dealer-seed.json scripts/dev-site.sh dealer themes/hinata --serve
node themes/hinata/dev/shoot-dealer.mjs http://127.0.0.1:<port> build/shots/hinata-dealer-fixture
```

Repeat with `--no-phone` on both the seed and the shoot script to check that the action bar is absent
(the dev site cannot load the enquiry form), and with `--wa-only` to check a bar with WhatsApp and no Call.

## Place variant

The place page, category and area pages and the what and where search are checked on the
`directory` site type. The plugin markup a bare dev site cannot print lives in
`place-fixture.html`; `shoot-place.mjs` swaps it into the seed pages.

- `place-seed.mjs`: writes `build/dev/hinata-place-seed.json` from `site-types/directory/seed.json`
  (home hero replaced by the place `search_hero`, a Browse index and featured places, red accent).
  `--home-variant` writes `build/dev/hinata-place-home-seed.json` with Listing layout set to
  `home`: area pages must fall back to the realty layout.
- `place-fixture.html`: the markup the listings plugin prints (copied from its templates, invented
  content): `search`, `search-map`, `search-list`, `search-none`, `signin`, `account`, `claim`,
  `submit`, `plans`, `placed`, `latest`, `reviews`, `claimed` (both badge states) and `place-msg`
  (the message block of the place page). Re-copy it whenever the plugin markup changes.
- `shoot-place.mjs`: light and dark shots at 1440 and 390 (800 too for the search fixtures) of every
  seed page and fixture, plus scripts off; fails on console errors, wrong status, overflow, a missing
  or repeated h1, a place with hours but no hours table, and a page without `data-hin-places`. It
  also checks 3, 2 and 1 result columns at 1440, 800 and 390, card images inside their card, a 16 px
  inset for every listings block at 390, the delete-account button not looking like the primary
  action, the muted "No reviews yet" line, and the message form shown on a claimed place only.

```sh
node themes/hinata/dev/place-seed.mjs
DEV_SITE_SEED=build/dev/hinata-place-seed.json scripts/dev-site.sh directory themes/hinata --serve
node themes/hinata/dev/shoot-place.mjs http://127.0.0.1:<port> build/shots/hinata-place-extra
```

## Jobs variant

The job rows, the job page, company pages, the apply form and the employer blocks are checked on the
`jobs` site type. The plugin and form markup a bare dev site cannot print lives in
`jobs-fixture.html`; `shoot-jobs.mjs` swaps it into the seed pages.

- `jobs-seed.mjs`: writes `build/dev/hinata-jobs-seed.json` from `site-types/jobs/seed.json` (home hero
  replaced by the jobs `search_hero`, a featured jobs section, cobalt accent, the kit's header and footer
  menus as `url` items, pages `jobs`, `post-a-job`, `employers`, `job-alerts` and `candidate-privacy`, Listing
  archive URL `/jobs`). `jobs` and `employers` are builder pages that start with a listings-style block, as in the
  kit, so they check the page-name h1).
  `--forced` writes `build/dev/hinata-jobs-forced-seed.json`: the realty dev seed with Listing layout
  set to Job, a smoke test of the job templates on listings with no job fields.
- `jobs-fixture.html`: the markup the listings plugin and core print (invented content): `search`,
  `dash` (entries, applications, stages), `submit`, `plans`, `credits` (the kit's packages), `alerts`,
  `alerts-signup`, `apply` and `apply-error` (the
  `listing-enquiry` form with its CV field, hint and error summary). Re-copy it whenever that markup changes.
- `shoot-jobs.mjs`: light and dark shots at 1440 and 390 of every seed page and fixture, plus scripts
  off; fails on console errors, wrong status, overflow, a missing or repeated h1 and a page without
  `data-hin-jobs`. Its `checks` map holds the per-page checks.

On-site Apply needs core v1.5.9 or later, which loads the enquiry form on the job page. The dev site has no
`listing-enquiry` form, so an on-site job shows the "How to apply" fallback there; link-mode jobs show Apply.
`shoot-jobs.mjs --apply` inserts the kit's `listing-enquiry` form into the dev database (`DATABASE_URL` overrides
the connection; it needs `psql`), checks the job page at 1440 and 390 (form with a file field, the 180-day notice,
Apply card or bar), and removes the form again:

```sh
node themes/hinata/dev/jobs-seed.mjs
DEV_SITE_SEED=build/dev/hinata-jobs-seed.json scripts/dev-site.sh jobs themes/hinata --serve
node themes/hinata/dev/shoot-jobs.mjs http://127.0.0.1:<port> build/shots/hinata-jobs
node themes/hinata/dev/shoot-jobs.mjs http://127.0.0.1:<port> build/shots/hinata-jobs --apply
```

## Homes search

The homes search (a realty site, no places, cars or jobs flag on `<html>`) and the property page
enquiry form are checked on the plain realty dev site. The dev site installs no plugin, so the
listings search markup lives in `homes-fixture.html`; `shoot-homes.mjs` puts it into `/fees` (the page
head with the h1, retitled) and into the home.

- `homes-fixture.html`: the listings plugin's `listing_search` section printed by hand with homes
  content (invented): `sale-grid` (featured home, Grid and List switch, pager), `sale-list`,
  `rent-grid`, `none` (no results and hints) and `home-featured`. Re-copy it whenever the plugin
  markup changes.
- `shoot-homes.mjs`: light and dark shots at 1440 and 390 of every fixture (the alert box open in
  one), plus scripts off at 390; fails on console errors, overflow, a missing or repeated h1, a
  filter or search control under 44 px high, and a page with `data-hin-places`, `data-hin-cars` or
  `data-hin-jobs` on `<html>`.
- `shoot-homes.mjs --enquiry`: inserts the kit's `listing-enquiry` form into the dev database when it
  is missing, loads `/property/harbour-view-terrace?v=1` (a new query string skips the page cache) and
  checks the "Request a viewing" link and the form in `#hin-enquiry-form`. The form shows on core
  v1.5.9 or later only; older cores leave `.Forms` empty on entity pages.

```sh
scripts/dev-site.sh realty themes/hinata --serve
node themes/hinata/dev/shoot-homes.mjs http://127.0.0.1:<port> build/shots/hinata-homes
node themes/hinata/dev/shoot-homes.mjs http://127.0.0.1:<port> build/shots/hinata-homes --enquiry
```
