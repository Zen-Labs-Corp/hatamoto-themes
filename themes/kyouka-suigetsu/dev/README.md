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
