# Hinata

Paper and ink listings theme: search hero, listing cards with status slips, ruled fact ledgers, results with a map slot, agent and area pages. Light and dark.

![Hinata](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for realty sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install hinata-<version>.hmp
hatamoto theme activate hinata
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Hinata > Settings**:

| Setting | Default | What it does |
| --- | --- | --- |
| Colour mode | `light` | what a first visit shows: `light`, `dark` or `auto` (follows the system); visitors can still switch |
| Spacing | `comfortable` | `compact` tightens the space between sections |
| Listing layout | `auto` | which facts a listing shows: `auto`, `home`, `vehicle`, `place` or `job`; `auto` picks `job` when the entry has an employment type, `vehicle` when the entry has a make and a mileage, `home` when it has bedrooms, tenure, property type or energy rating, `place` when it has categories or a trading status. A site with categories also gets place-style category and area pages; set `home` or `vehicle` to keep those layouts everywhere |
| Text on the accent colour | `light` | `dark` suits a bright accent such as yellow: text on accent fills, links and focus rings turn dark, and dark mode keeps the accent as set |
| Currency symbol | `£` | printed before every price |
| Enquiry form slug | `listing-enquiry` | the form the enquiry block asks the site to show; the property page needs core v1.5.9 or later to offer it |
| Search results page | `/properties` | where the search hero submits; a car search card falls back to `/used-cars` while this still holds `/properties`; a site installed from the realty kit has no `/properties` page, so set it to `/property-for-sale` |
| Show “Powered by Hatamoto CMS” | on | the link to hatamoto.dev after the copyright in the footer |

Colours, fonts and corners follow **Theme > Colours and fonts**. In dark mode the accent
lightens so text on it keeps its contrast.

## What it ships

Hinata is a listings theme with a realty variant. The base is neutral (a card, a price, a
ruled ledger of facts, a results page with a map slot); the realty variant adds the facts a
home needs (bedrooms, tenure, council tax, energy rating, floor plans). A vehicle variant, chosen by the `make` and `mileage` fields, does the same for a used car dealer: a card with a windscreen price, a key facts ledger, a specification table, a car page with test drive and enquiry card, a phone bar, a make, model, price and mileage search card, and styles for the dealer pages the listings plugin prints (used cars, recently sold, finance, part exchange). Its one extra script, `assets/js/hinata-dealer.js`, narrows the model list to the chosen make and adds autofill hints to the enquiry fields; it loads only on sites that have cars. It needs a Hatamoto
that supports `ref` in templates (core v1.5.6 or later).

**Layouts owned:** `base`, `archive-listing` (search results), `single-listing`,
`archive-agent`, `single-agent`, `archive-area`, `single-area`, `archive-company`, `single-company`, `404`. Everything else
(pages, posts, forms) comes from the built-in theme, restyled with paper and ink.

**Sections:**

| Section | Props |
| --- | --- |
| `search_hero` | `headline`, `lede`, `image`, `imageAlt`, `action`, `buyLabel`, `rentLabel`, `areaLabel`, `maxLabel`; with `variant` set to `vehicle` it is the car search card: `status`, `makeLabel`, `modelLabel`, `priceLabel`, `mileageLabel`, `submitLabel`, `chips` (`label`, `href`); with `variant` set to `jobs` it is a job search: `qLabel`, `submitLabel`, `status` |
| `ref_index` | `heading`, `schema` (`category` or `area`), `counts` (show entry counts, default on), `linkText`, `linkUrl` |
| `featured_entries` | `heading`, `schema` (default `listing`), `attr` (default `featured`), `limit`, `linkText`, `linkUrl` |
| `valuation_band` | `heading`, `text`, `ctaLabel`, `ctaUrl` |
| `reviews_band` | `score`, `count`, `source`, `quotes` (`text`, `name`) |

## Partials for later kits

A kit that adds another listing type can reuse these. Each is a `define` in `partials/`:

| Template | Dot |
| --- | --- |
| `hin-listing-card` | `dict "Item" <related item> "Cur" <currency symbol> "Variant" <listing_variant>` |
| `hin-listing-facts` | `dict "A" <attrs> "Mode" "line" or "ledger" "Variant" <listing_variant> "Cur" <currency symbol>` |
| `hin-listing-enquiry` | the layout root |
| `hin-listing-filter-rail` | `dict "Root" <layout root> "Action" <results url> "Areas" <area items>` |
| `hin-listing-facts-vehicle` | the same dict as `hin-listing-facts` (`listing-facts-vehicle.html`) |
| `hin-listing-card-vehicle` | the same dict as `hin-listing-card` (`listing-card-vehicle.html`) |
| `hin-listing-spec-table` | the attrs map of a car (`listing-spec-table.html`); never prints the VIN |
| `hin-listing-contact-bar` | `dict "Root" <layout root> "Form" <bool> "Drive" <bool>` (`listing-contact-bar.html`) |
| `hin-listing-enquiry-vehicle` | the layout root (`listing-enquiry-vehicle.html`) |
| `hin-listing-vehicle` | the layout root; the whole car page (`listing-vehicle.html`) |
| `hin-search-hero-vehicle` | the `search_hero` section view (`search-hero-vehicle.html`) |
| `hin-entry-row` | `dict "Item" <related item>`; one place as a row, with no rating (`entry-row.html`) |
| `hin-hours` | `dict "Hours" <hours list> "Note" <hours note>`; the opening hours table, nothing without hours (`hours.html`) |
| `hin-ref-index` | `dict "Schema" "category"\|"area" "Attr" <attribute> "Counts" <bool> "Base" <url base> "Limit" <number>`; the printed index (`ref-index.html`) |
| `hin-ref-page` | `dict "Root" <layout root> "Attr" "categories"\|"area" "Schema" "category"\|"area"`; a category or area page (`ref-page.html`) |
| `hin-listing-place` | the layout root; the whole place page (`listing-place.html`) |
| `hin-search-hero-place` | the `search_hero` section view for `variant: place` (`search-hero-place.html`) |
| `hin-search-hero-jobs` | the `search_hero` section view for `variant: jobs` (`search-hero-jobs.html`) |
| `hin-job-row` | `dict "Item" <related item> "Cur" <currency symbol> "Variant" <listing_variant>`; one job as a row (`job-row.html`) |
| `hin-job-tile` | `dict "Name" <company name> "Logo" <image src or empty> "Size" "sm"\|"lg"`; the logo or an initials tile (`job-row.html`) |
| `hin-job-salary` | `dict "A" <attrs>`; `£55k-£68k a year`, nothing without a minimum (`job-row.html`) |
| `hin-job-ago` | `dict "T" <time>`; today, N days ago or the date (`job-row.html`) |
| `hin-listing-job` | the layout root; the whole job page (`listing-job.html`) |
| `hin-job-apply-bar` | `dict "Href" <apply url>`; the Apply bar fixed to the bottom on phones (`job-apply-bar.html`) |

`hin-listing-facts` picks the facts block named by the variant: `listing-facts-<variant>.html`
defines `hin-listing-facts-<variant>`. `auto` chooses `home` when the entry has bedrooms,
tenure, property type or an energy rating, and otherwise prints only its key features. To add
a variant, add `partials/listing-facts-<name>.html` with the matching `define`.

## Plugin slots

On a listing the theme asks the site for three blocks and never defines them; a plugin that
provides them shows them, and without one the space stays empty:

- `listing_map` with `mode: entry` (the map on a listing) and `mode: results` (the map next to
  the search results; the List and Map switch only appears when it is there)
- `payment_estimate` (a monthly cost box under the facts); the theme styles it so every item of
  the credit example has one size and weight, one row per figure with the amount on the right and
  the statement last
- `credit_statement` in the footer, above the copyright line; it prints when the listings plugin
  provides the section and nothing otherwise

The slots for a local business site are listed under [Local business sites](#local-business-sites).

## Dealer sites

For a used car dealer:

- set **Search results page** to `/used-cars`;
- set the colours in **Theme > Colours and fonts** (for example paper `#f1f1ee`, text `#121314`,
  accent `#f2c200`) and **Text on the accent colour** to `dark`;
- keep the core floating contact button off: on phones the car page has its own bar with Book a
  test drive, Call and WhatsApp (each only when it exists: the form, a phone, a WhatsApp number;
  no bar when there is none);
- WhatsApp comes from a business contact point named WhatsApp, else from the business phone, and
  only when that number is international (starts with `+`).

Theme sections a dealer kit can use: `search_hero` (with `variant` set to `vehicle`),
`featured_entries`, `reviews_band` and `valuation_band` (for a part exchange teaser). Plugin and
core sections the theme styles: `listing_search`, `payment_estimate`, `listing_alerts` and
`contact_form` (the `listing-enquiry` form shows its kind choice as two tabs on a car page).

## Local business sites

For a local directory (cafes, trades, shops):

- **Listing layout** `auto` is enough: a site with categories gets the place layout;
- `search_hero` with `variant` set to `place` is a what and where search. It sends `q` (the
  text) and `area` (the area id) to **Search results page**;
- the `ref_index` section prints the category index: top level categories as headings, the next
  level as links with the number of places (`counts`); it shows nothing when the site has none;
- a category page and an area page show the intro, the sub-categories or sub-areas, and the places
  that reference that category or area directly, as rows. "See all" goes to **Search results page**, or `/search` when that is unset or still `/properties`;
- the place page shows the name, trading status, Call, Website and Directions buttons, the opening
  hours table, features, the map and the About text. With the listings plugin installed it also
  shows the claim link or "✓ Claimed" under the name, and a "Message this business" form for
  claimed places.

Rows drawn by the theme show no rating: the plugin draws ratings.

Plugin and core blocks the theme styles on a place site. The wrapper is styled; the markup is the
plugin's:

| Block | What it is |
| --- | --- |
| `listing_search` | the search page: filter bar, cards in a grid, list rows, the map split, pager, no-results hints and the alert box |
| `claim_badge` | the claim link or "✓ Claimed" on a place page (see Plugins below) |
| `listing_reviews` | the reviews summary, list, owner reply and review form; styled wherever the plugin prints it |
| `listing_map` | the map on a place page |
| `placed_entries` | sponsored places drawn as cards in a featured band; the plugin prints no "How results are ranked" link here (the search section prints it from `text.ranking_path`) |
| `latest_reviews` | the latest reviews list |
| `contributor_dashboard` | sign in, the owner's places and the claim code; sign out is secondary and delete is a red outline button |
| `listing_submit` | the add your business form |
| `placement_plans` | the advertise plans with a radio choice |

The message form uses the form named by the `enquiry_form` setting (default `listing-enquiry`)
and shows only when the badge says Claimed (a CSS `:has(.lst-claimed)` rule). Without CSS it shows
on every place; the plugin then sends the message to the contact person or the site owner.

`listing_reviews` prints nothing on the place page with listings 0.12: the plugin fills it only as
a page block. The theme styles it and will show it on the place page once the plugin can print it
from the layout.

### Plugins

The theme calls no plugin function. It calls one plugin partial, with an empty fallback in
`partials/plugin-fallbacks.html`, so pages render as before when the plugin is not installed:

| Partial | From |
| --- | --- |
| `plugin/listings/claim_badge` | listings: the claim link or "✓ Claimed" on a place page |

## Job board sites

For a job board (listings with an employment type, companies as their own type):

- **Listing layout** `auto` is enough: a listing with an employment type gets the job layout and
  the page carries `data-hin-jobs`. Set **Search results page** to `/jobs`, or whatever page holds
  the search;
- `search_hero` with `variant` set to `jobs` asks What (`q`) and Where in one row and sends both to
  **Search results page**. Where is the workplace filter (Anywhere, Remote, Hybrid, On site); its key is the
  section prop `whereKey` (default `f2`, the jobs kit's workplace filter);
- the header: when the menu has items whose address is `/job-alerts`, `/pricing` or `/employers`, they sit in a
  strip above the header and not in the main nav (the phone Menu keeps every item). An item for `/post-a-job`
  is the header button when no header button is set. On a menu without those addresses nothing moves. The footer
  menu is laid out in three columns beside the brand (two on phones);
- a page that starts with a listings block (`listing_search`, `contributor_dashboard`, `listing_submit`,
  `placement_plans`, `listing_alerts`) or with `featured_entries` or `ref_index`, and has no heading of its own,
  shows the page name as its h1;
- a job shows its salary with a hyphen (`£55k-£68k a year`), the type, the place and the age of the
  posting. A company with no logo gets a tile with its initials;
- **Apply:** a job with `apply_mode` set to `link` points Apply at `/p/listings/out/<id>`. Any other
  open job points it at the form named by **Enquiry form slug** (default `listing-enquiry`), under a
  line saying who gets the application and that it is kept for 180 days, linked to `/candidate-privacy`.
  The Apply card shows on desktop and the bar on phones. A closed or filled job shows "This job is closed"
  and no Apply;
- on-site Apply needs core v1.5.9 or later, which loads the enquiry form on the job page. The apply block
  shows its notice beside the form from 1200 px, and the form heading is "Apply to <company>". An open job on a
  page without the form shows a "How to apply" block instead: the company website when it has one, else a
  line telling the candidate to contact the employer;
- the filters of the search page are a plain GET form that works without JavaScript: a facet rail beside
  the results from 1024 px, and pills that wrap on phones. A filter with a value is drawn filled. A paid
  result carries a Featured tag;
- company pages list the company's open jobs; `archive-company` is used when the site gives the
  company type a page of its own.

Plugin blocks the theme styles on a job board: `listing_search` (filter rail and rows),
`contributor_dashboard` (jobs, applications with a stage control, sign in), `listing_submit`,
`placement_plans` (package cards), `listing_alerts`. The wrapper is styled; the markup is the
plugin's.

## The enquiry form

The enquiry block shows the agent, Call and Email (on phones they sit in a bar at the
bottom), and a Request a viewing button with the form when the form is loaded for the
listing. Core loads a form only when the page references it, so the block shows the form
only if a form with the **Enquiry form slug** (default `listing-enquiry`) is referenced by
the listing, for example `[form slug="listing-enquiry"]` in its description. Without it the
block offers Call and Email.

## Fonts

Mona Sans and Spectral, both SIL Open Font License 1.1, self-hosted from
`assets/fonts/` with their licence texts.

## Sections

For `scripts/kit-theme-sections.txt` of the kits:

```
# hinata 0.5: search_hero (variant jobs): headline,lede,image,imageAlt,action,qLabel,whereLabel,whereKey,submitLabel,status; featured_entries: heading,schema,attr,limit,linkText,linkUrl; listing_search, listing_submit, placement_plans, contributor_dashboard, listing_alerts (listings plugin)
hinata search_hero
hinata featured_entries
```

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh realty themes/hinata --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/hinata                     # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
