Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json` (optional): replaces `site-types/<type>/seed.json` for this theme
  in `scripts/dev-site.sh`. Same format, see `site-types/README.md`.
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`, `publisher`, `realty`, `studio`, `retail`, `salon`, `charity`, `directory`, `jobs`, `tours`, `trades`, `clinic`, `photo`, `courses`).

## kyouka-suigetsu

- `check-saas.mjs`: checks beyond `scripts/check.sh`: the pricing period switch
  without JavaScript (click and arrow keys), compare-table header scopes,
  JSON-LD (one `SoftwareApplication` and an `Offer` per priced tier on
  `/pricing`, none elsewhere), the logo wall groups, a text-only price tier,
  the header tab order, one `h1` per page, and dark-mode shots of every seed
  page at 1440 and 390.
- Run it against a served site:

  ```
  scripts/dev-site.sh saas themes/kyouka-suigetsu --serve
  node themes/kyouka-suigetsu/dev/check-saas.mjs http://127.0.0.1:<port> build/shots/kyouka-suigetsu-dark
  ```

- Without `offer_currency` no page may carry JSON-LD offers:

  ```
  jq 'del(.theme_settings["kyouka-suigetsu"].offer_currency)' themes/kyouka-suigetsu/dev/seed.json > /tmp/ks-nocur.json
  DEV_SITE_SEED=/tmp/ks-nocur.json scripts/dev-site.sh saas themes/kyouka-suigetsu --serve
  node themes/kyouka-suigetsu/dev/check-saas.mjs http://127.0.0.1:<port> build/shots/kyouka-suigetsu-dark --no-currency
  ```

- `EXPECT_OFFERS=<n>` overrides the Offer count computed from the pricing page;
  `CHROME=<path>` the browser.

### Conference

`shoot-conference.mjs` checks the conference pages and the plugin fixtures in
`conference-fixture.html` (agenda grid, my-agenda, session meta, speaker sessions,
star count, venue card, tickets, event page content). The agenda markup follows the
agenda plugin 0.1.1 and the event widgets follow the first-party widget files; none
of the plugins needs to be installed.

- Serve the conference site type with this theme:

  ```
  jq -f themes/kyouka-suigetsu/dev/conference-event.jq site-types/conference/seed.json > /tmp/ks-conf-event.json
  DEV_SITE_SEED=/tmp/ks-conf-event.json scripts/dev-site.sh conference themes/kyouka-suigetsu --serve
  ```

  The seed filter adds a `calendar-event` entry, so the dev site has an event page
  (`/events/lanternfield-conf-2030`) that goes through `single-calendar-event`.

- Shoot every conference page and fixture, light and dark, 1440 and 390 wide
  (console errors, other-origin requests, overflow at 390, one `h1`, text contrast,
  focus indicators, the my-agenda accessible name, the event content inside the title
  column, the gap from the agenda intro to its tabs, and the day and track tabs: no
  underline, filled only when current, segmented control look, track colour dot):

  ```
  node themes/kyouka-suigetsu/dev/shoot-conference.mjs http://127.0.0.1:<port> build/shots/ks-conf-fx
  ```

- `dev/check.sh` (run by `scripts/check.sh`) serves the conference site type and runs both of these; the fixtures include the agenda break links and the CFP sections, which must sit in the page title column.

- The same pages with JavaScript off (text present, no overflow):

  ```
  node themes/kyouka-suigetsu/dev/shoot-conference.mjs http://127.0.0.1:<port> build/shots/ks-conf-nojs --no-js
  ```

- A sponsor wall grouped by tier, and a session with a video link:

  ```
  jq '(.pages[] | select(.slug == "sponsors") | .sections) |= [.[0], {"id": "logo_wall-2", "type": "logo_wall", "content": {"heading": "Sponsors", "schema": "sponsor", "group_by": "tier", "group_order": "gold,silver,community"}}]
      | (.entries.session[] | select(.slug == "hands-on-accessibility-testing") | .attributes.video_url) = "https://example.com/talk"' \
    site-types/conference/seed.json > /tmp/ks-conf-wall.json
  DEV_SITE_SEED=/tmp/ks-conf-wall.json scripts/dev-site.sh conference themes/kyouka-suigetsu --serve
  ```

  `/sponsors` lists gold, silver, community, then any other tier A-Z; the session
  page shows a "Watch the video" link (an embed only for an allowed video host).

- `shoot-conference.mjs` also fails when a session or speaker paragraph is printed
  twice (abstract or bio next to the entity body), the entity body is indented,
  `/sessions` shows fewer rows than the seed has sessions, repeats a day heading or
  paginates, a heading level is skipped on a theme-owned page, and on any text
  contrast or missing focus indicator in header, main and footer over every tab stop.
  No axe run is part of it.
- `group_order` matches trimmed, case-insensitive tiers (spaces inside a name stay)
  and prints the stored tier name. With a `tier` schema that has no `enum`, set tiers
  `Gold`, `Media Partner` and `Media Partner ` (trailing space) and
  `"group_order": "gold, media partner ,silver"` on the sponsors `logo_wall`:

  ```
  curl -s http://127.0.0.1:<port>/sponsors | grep -o 'group-title">[^<]*'
  ```

  expect `Gold`, `Media Partner`, `silver`, `community` in that order, `Media Partner`
  once (the trailing-space tier joins it) and no lower-cased key.
- On a site without a `/sponsors` page entity the sponsors archive keeps the outline
  h1, h2 (no h3 for the tier titles):

  ```
  curl -s http://127.0.0.1:<port>/sponsors | grep -o '<h[1-4][^>]*>' | sort | uniq -c
  ```

- Not covered: on a phone the agenda plugin repeats a session that spans slots once per
  slot ("Continues"); the theme cannot tell those items apart, so it leaves the plugin's
  list as it is.
- Not covered: the ticket payment return page is the ticketing plugin's own page and
  does not use the theme.
- Not covered: a session page without the agenda plugin shows no day, time or room.
  The `session_meta` fallback cannot read attributes, and the layout cannot tell
  whether the plugin partial printed anything, so printing them there would double
  the text once the plugin is installed.
- `/sessions` lists up to 100 sessions in one query (the most a query returns); a
  longer programme needs a paginated list again.

- A pricing section and `offer_currency` still print no `SoftwareApplication`
  JSON-LD outside the saas pricing page:

  ```
  jq '(.pages[] | select(.slug == "tickets") | .sections) += [{"id": "pricing-9", "type": "pricing", "content": {"heading": "Passes", "variant": "cards", "tiers": [{"name": "Standard", "currency": "£", "price": 240, "features": [{"text": "Both days", "included": true}], "ctaText": "Buy", "ctaLink": "#"}]}}]
      | .theme_settings = {"kyouka-suigetsu": {"offer_currency": "GBP"}}' \
    site-types/conference/seed.json > /tmp/ks-conf-price.json
  DEV_SITE_SEED=/tmp/ks-conf-price.json scripts/dev-site.sh conference themes/kyouka-suigetsu --serve
  curl -s http://127.0.0.1:<port>/tickets http://127.0.0.1:<port>/ | grep -c SoftwareApplication
  ```

- The home page's speaker list, keynote list and sponsor lists are core `entry_list`
  sections and keep the core look. A rule such as
  `.hm-entry-list:has(a[href^="/speakers/"])` would restyle them per content type, but
  Chrome then repaints every `<select>` placeholder on other sites by a few
  anti-aliased pixels, so the theme ships none. A schema class on `entry_list` in the
  core would give a safe hook.
