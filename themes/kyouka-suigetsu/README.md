# Kyouka Suigetsu

A product-marketing theme for software sites: app buttons in the header, pricing cards with a no-JS period switch and compare table, a date-first changelog, feature and customer pages. Conference sites get session, speaker and sponsor pages too.

![Kyouka Suigetsu](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for the `saas` site type (and the `conference` site type), in a light and a dark mode.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install kyouka-suigetsu-<version>.hmp
hatamoto theme activate kyouka-suigetsu
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## What it renders

- **Header**: logo, menu, and the two app buttons (sign in, sign up), then the light and dark toggle. A no-JS mobile menu.
- **Home** (`layouts/home.html`): the built-in sections restyled for a product page: hero with a framed product shot, logo strip, feature cards, stats, testimonials, call to action, the waitlist form.
- **Pricing** (the `pricing` section): cards with a period switch that works without JavaScript (radio buttons and labels, arrow keys included), a compare table with proper header scopes, a text-only tier ("Custom") that keeps the card height, and the FAQ.
- **Content types**: `feature` (`single-feature`, `archive-feature`), `customer` (`single-customer`, `archive-customer`) and `update` (`single-update`, `archive-update`, a date-first changelog with New, Improved and Fixed kinds).
- **Conference content types**: `session` (`single-session` with video and slides, `archive-session` grouped by day), `speaker` (`single-speaker`, `archive-speaker` as a photo wall) and `sponsor` (`single-sponsor`, `archive-sponsor`, tiers in the order gold, silver, community, then A-Z).
- **Calendar events** (`single-calendar-event`): the page title, then the event-calendar and event-tickets blocks in the page column.
- **Agenda plugin hosts**: the partials `plugin/agenda/session_meta`, `plugin/agenda/speaker_sessions` and `plugin/agenda/star_count` (the my-agenda count in the header). They print nothing until the agenda plugin is installed. The agenda grid, the event-calendar and event-tickets widgets are styled.
- **Pages** (`layouts/page.html`): the page title is the single `<h1>` when the page's sections print none; a hero (or a contact form heading set to level 1) keeps the page's own.
- **Section** `logo_wall`: logos of the entries of one content type, optionally in groups by a field and, with `group_order`, in a chosen group order (for example `gold,silver,community`; other groups follow A-Z).
- **404**, and forms, prose and legal pages restyled.
- **Partials for extensions**: `ks-logo-wall`, `ks-card-grid` and `ks-setting-link` can be called from a child theme or a section.

## Settings

**Theme > Themes > Kyouka Suigetsu > Settings**, nine keys:

| Key | Default | What it does |
| --- | --- | --- |
| `color_mode` | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| `density` | `comfortable` | `compact` tightens the space between sections |
| `app_signin_label` | `Sign in` | text of the sign-in button |
| `app_signin_url` | empty | `https://...` or `/path`; empty hides the button |
| `app_signup_label` | `Start free` | text of the sign-up button (also the call to action on feature pages) |
| `app_signup_url` | empty | `https://...` or `/path`; empty hides the button |
| `status_url` | empty | the footer Status link; empty hides it |
| `offer_currency` | empty | ISO 4217 code such as `USD`; empty prints no price data |
| `app_category` | `BusinessApplication` | schema.org `applicationCategory` of the price data |

Colours, fonts and corners follow **Theme > Colours and fonts**.

## Price data (JSON-LD)

A page that has a `pricing` section and a set `offer_currency` carries one `SoftwareApplication` with an `Offer` for every tier whose price a visitor sees on load (the first period when there is a switch). A tier without a number ("Custom") gets no offer. Pages without a pricing section, and sites without `offer_currency`, print nothing.

## Fonts

Schibsted Grotesk and Figtree, both SIL Open Font License 1.1, self-hosted in `assets/fonts/` with their licences. The theme makes no request to another host.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh saas themes/kyouka-suigetsu --serve    # a seeded local site with this theme, live reload
scripts/check.sh themes/kyouka-suigetsu                    # the full check: package, render, browser
node themes/kyouka-suigetsu/dev/check-saas.mjs <base-url> <out-dir>   # pricing, JSON-LD, one h1 per page, dark shots
```

`dev/` is not part of the package; `dev/README.md` explains the script.

## License

Apache-2.0, see [LICENSE](LICENSE). Fonts: OFL-1.1, see `assets/fonts/`.
