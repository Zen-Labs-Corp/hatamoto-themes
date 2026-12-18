# Omotenashi

A calm, notice-board theme for small charities and nonprofits: causes, appeals, impact reports and volunteer roles

![Omotenashi](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for charity sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install omotenashi-<version>.hmp
hatamoto theme activate omotenashi
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Omotenashi > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Header button text (`header_cta_label`) | `Donate` | the button at the end of the header, also visible on phones |
| Header button link (`header_cta_url`) | `/donate` | where the button goes; the **Settings > Theme header button** of the site wins when it is set |
| Heading weight (`heading_weight`) | `800` | `600`, `700` or `800` |
| Text on the accent colour (`on_accent`) | `light` | `dark` for a pale accent such as yellow |
| Notice line (`notice`) | `latest` | the line under the header: `latest` links the newest entry of a type, `text` prints your own line, `off` hides it; never shown on the header button's pages |
| Notice line: type to follow (`notice_type`) | `campaign` | content type slug for `latest` |
| Notice line: your text (`notice_text`) | empty | the line for `text` |
| Registered charity number (`registered_number`) | empty | printed in the footer trust line by the donations plugin |
| Nonprofit status (`nonprofit_status`) | empty | a schema.org NonprofitType such as `UKTrust`, printed in the same line |
| Apply page (`apply_url`) | `/get-involved/apply` | role pages link to `<apply page>?role=<slug>` |
| Show “Powered by Hatamoto CMS” (`show_credit`) | `true` | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**: paper is the background
colour, ink the text colour and accent the primary colour. Tints, lines and muted text are
mixed from paper and ink, so any palette stays coherent.

## Contrast

Measured WCAG contrast ratios of the default palettes (text needs 4.5:1, control borders 3:1):

| Pair | Light | Dark |
| --- | --- | --- |
| Ink on paper | 15.4 | 14.9 |
| Muted text (68% ink) on paper | 5.7 | 7.3 |
| Muted text on tint (7% ink) | 4.9 | 6.3 |
| Text on accent fill | 5.7 (white on #B83A26) | 5.2 (paper on #D9644D) |
| Link on paper (links are ink, underlined) | 15.4 | 14.9 |
| Accent fill against paper | 5.1 | 5.2 |
| Control border (55% ink) on paper | 3.8 | 4.5 |

The accent is only ever a fill; it is not used as text colour. Rules and dividers (22% ink)
are decoration, not a control border. In dark mode the text on the accent is the paper colour. When you set your own accent colour it is kept in dark mode (with the **Text on the accent colour** setting), so check it reads well on the dark paper; paper and ink still switch.

## The header button

The header carries one action button. The theme prints it from `header_cta_label` and
`header_cta_url` (or the site's own header button when set), so a parish can say "Give" and a
museum "Book tickets" with no template edit. **The header menu item whose link equals the
button link is not shown in the nav; the button is.** A kit can therefore keep a plain
"Donate" item in its menu.

## Plugins

The theme calls no plugin function. It calls four partials, each with an empty fallback in
`partials/plugin-fallbacks.html`, so pages render cleanly when the plugin is not installed:

| Partial | From |
| --- | --- |
| `plugin/donations/progress` | donations: appeal progress on campaign pages |
| `plugin/donations/trust` | donations: the registered-charity line in the footer |
| `plugin/donations/donate_button` | donations: the give button on cause and campaign pages |
| `plugin/share_buttons/links` | share-buttons: on campaign pages and the thank-you page |

### Plugin markup the theme styles

The donations plugin's class names are not fixed yet, so the theme styles by structure.
Plugin authors can align to these hooks (`assets/css/omotenashi-plugins.css`):

| Selector | Styles |
| --- | --- |
| `.om-appeal progress`, `dl`/`dt`/`dd`, `a` | progress bar, figures and the give link on campaign pages |
| `.om-give a` | the give link on cause pages |
| `.om-trust` | the footer trust line |
| `main fieldset`, `legend`, `label` with a radio, `input`, `select`, `button[type=submit]` | forms: radio groups as ledger rows with an accent bar on the chosen row, 44 px targets |
| `.om-share .share-buttons__list`, `.share-buttons__link` | share-buttons links |
| `.hm-stats__number`, `.hm-stats__label` | the core stats section |

The base layout carries the `plugin-head` and `plugin-body` slots (popups and others).

## Sections

For `scripts/kit-theme-sections.txt` of the kits:

```
# omotenashi 0.1: story_hero: headline,line,image,image_alt,caption,button_label,button_url,button2_label,button2_url; card_grid: heading,intro,schema,limit,link_label,link_url; stats (core): heading,stats[]; donate_form, designation_totals (donations plugin)
omotenashi story_hero
omotenashi card_grid
omotenashi donate_form
omotenashi designation_totals
omotenashi stats
```

## Extending for another kit

Add `layouts/single-<type>.html` and `archive-<type>.html` for new content types and a
stylesheet `assets/css/omotenashi-<kit>.css`; do not rewrite the base layout. The `om-card`
partial takes any entry (`dict "Item" . "H" 2 "Meta" "..." "Action" "..."`), so sermons,
groups, exhibitions or objects reuse it.

## Credits

Fonts, all OFL-1.1 and self-hosted: Besley, Libre Franklin and Spline Sans Mono (licences in
`assets/fonts/`).

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh charity themes/omotenashi --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/omotenashi                            # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
