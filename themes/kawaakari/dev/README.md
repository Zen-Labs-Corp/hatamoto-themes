Development files, never packaged.

- `brief.md`: the design brief this theme was built from (site type, vibe,
  references, palette, fonts, must-haves).
- `seed.json`: replaces `site-types/<type>/seed.json` for this theme in `scripts/dev-site.sh`.
  Same format, see `site-types/README.md`. Kawaakari ships one: the docs seed plus a `blocks`
  page (steps, tabs with headings inside, details).
- `site-type`: one line, the site type the theme is checked against
  (`business`, `blog`, `portfolio`, `docs`, `landing`, `restaurant`, `hotel`, `publisher`).
- `smoke.mjs`: browser smoke test (checks counted in the run output): lazy doc-tools detection (ping 200 JSON and 404, blocks visible until a failed ping hides them),
  every seed surface at 1440, 1024 and 390, light and dark mode (OS dark, stored light or dark,
  persistence), JS off, the Copy page pill height (34-36 px, one row, 1440 and 390, light and dark), the search dialog by keyboard (Enter opens the first result, Esc closes when empty) with stubbed `/p/doc-tools/` answers, the Copy
  page menu, the feedback form, code cards, the steps, tabs and details blocks (bar built by the script, keyboard, JS off, dark), the tab bar fade and hash links into tabs, WCAG contrast and the script byte budgets (kawaakari.js 9728 B).

Run it against a throwaway site:

```sh
scripts/dev-site.sh docs themes/kawaakari --serve      # prints the base URL, keep it running
node themes/kawaakari/dev/smoke.mjs http://127.0.0.1:<port> build/shots/kawaakari-extra
```

It is run by hand and is not part of `scripts/check.sh`. Needs `npm ci` in `scripts/` and Chrome (`CHROME` overrides `/usr/bin/google-chrome`). It exits 1 on
any problem. Extra shots written to the output directory: `home-1440`, `doc-1440`, `doc-1024`,
`section-1440`, `settings-1440`, `licence-1440`, `changelog-1440`, `search-1440`, `404-1440`,
`home-dark`, `doc-dark`, `section-dark`, `search-dark`, `404-dark`, `dialog-1440`, `dialog-dark`,
`dialog-390`, `menu-390`, `menu-390-jsoff`, `doc-390-toc`, `copy-menu`, `copy-menu-390`,
`blocks-1440`, `blocks-dark`, `blocks-390`, `blocks-390-end`, `blocks-nojs`, `feedback-1440`, `feedback-390-no`, `nojs-single-doc-1440`,
`single-doc-1440-light`, `single-doc-1440-dark`, `single-doc-390-light`, `single-doc-390-dark`.
