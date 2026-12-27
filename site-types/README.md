# Site types

Each folder holds `seed.json`, the sample content `scripts/dev-site.sh` puts on a
fresh local site so a theme is designed and checked against realistic pages. A
theme picks its type in `themes/<name>/dev/site-type`; `themes/<name>/dev/seed.json`,
when present, replaces the type's seed for that theme. `DEV_SITE_SEED=<file>
scripts/dev-site.sh <type> ...` seeds that file instead of either default; its
media resolve next to it and in `site-types/<type>`.

| Type | The sample site | Pages it exercises |
|---|---|---|
| `business` | an advisory firm | section-built home, services with pricing, about with team, contact, posts |
| `blog` | a travel and food journal | 10 posts in 5 categories, long-form typography, archive, category, author, search; photos from Pexels (free to use, see `blog/media/CREDITS.md`) |
| `portfolio` | a graphic designer | a `project` content type at `/work`, case studies with images, about, contact |
| `docs` | a CLI tool's documentation | a `doc` content type at `/docs` with nested paths, group labels in the sidebar, callouts, titled code, big tables, a page without headings, a changelog |
| `landing` | a SaaS product | one long page: hero, logos, bento features, steps, stats, pricing, FAQ, CTA |
| `restaurant` | a harbour osteria | `menu`, `experience` and `space` types at `/menu/{slug}`, `/experiences/{slug}` and `/private-dining/{slug}` (the table-booking contract's menu, experience and space schemas merged over `like: post`, no archives: the pages own `/menu`, `/experiences`, `/private-dining`), 4 menus with diet tags, allergens, a sold-out dish and a dated menu, 2 experiences, 2 private spaces, the kit's 12 content pages and a `table-booking-page` type (`like: page`) with placeholders at `/reserve`, `/my-reservation`, `/gift-cards`, `/gift-cards/balance` (the plugin replaces them), news; generated images |
| `hotel` | a 22-room courtyard hotel | room and offer types at `/rooms` and `/offers`, photo-led home, good-to-know facts, reviews, location, FAQ, policies; photos from Pexels (free to use, see `hotel/media/CREDITS.md`); the seeded room and offer schemas are the kit's contract fields merged over `like: post`, so they also carry post's fields and the archive path |
| `publisher` | an independent publication on coffee roasting | 12 posts in 3 categories over four months, with free, members-only and paid posts (one cut each), a lead post with footnotes, a pull quote and a wide table, an `episode` type at `/podcast` (the contract's schema merged over `like: post`, no audio), three on-team authors with monograms, the `start` menu with six picks, about, start here, authors, subscribe, sign in, account and recommendations, the kazahana settings and a header button; photos with credits in `publisher/media/CREDITS.md` |
| `realty` | an independent estate and letting agency | `listing`, `agent` and `area` types at `/properties` (detail `/property/{slug}`), `/team` and `/areas` (the contract's schemas merged over `like: post`): 14 homes for sale and to rent (available, reduced, under offer, sold STC, let agreed, sold, let) with galleries, floorplans and agent and area links, 3 agents, 3 area guides; synthetic images generated for this repository (see `realty/media/CREDITS.md`) |
| `dealer` | an independent used car dealer | a `listing` type at `/used-cars/{slug}` (the dealer contract's car schema merged over `like: post`, no archive: the `used-cars` page owns `/used-cars`), 18 cars (14 available incl. one reduced and two featured, 1 reserved, 3 sold) with galleries, the kit's 19 pages with sample text (stock pages list cars with `entry_list` until the listings plugin is installed), 6 reviews as testimonials, a business block with phone, hours, address and a WhatsApp contact point; generated images (see `dealer/media/CREDITS.md`); `dealer/cars.json` is the cars part alone (the 18 cars and the 42 images they use, no pages, types or menus) for a site that already has the dealer kit: `scripts/seed-site.py site-types/dealer/cars.json` |
| `studio` | a two-room reformer pilates and yoga studio | `class` and `instructor` types at `/classes` and `/team` (the contract's schemas merged over `like: post`, plus the `class-booking-page` type), pages at the kit's 17 slugs incl. schedule, pricing, new here, book, sign in, account (plain pages: the plugin's sections appear once it is installed), waiver and policies; generated images (see `studio/media/CREDITS.md`) |
| `retail` | a small homeware and larder shop with one street shop | a `product` content type at `/products` with its archive at `/shop` (the cart contract's fields merged over `like: page`), 16 products in 4 categories with variants, a pickup-only and an age-confirm product, category archive, cart, checkout and order pages with the fallback text the plugin replaces, visit us, delivery, legal templates |
| `salon` | a hair and beauty salon with a small spa | `service` and `team-member` types at `/services` and `/team` (the contract's schemas merged over `like: post`), 8 services in 4 categories with time and from price, 6 team members, gift vouchers, new clients, visit, policies, FAQ, careers and the other plain pages (booking pages come with the plugin); photos from Pexels, free to use (see `salon/media/CREDITS.md`) |
| `charity` | a community food charity | `cause`, `campaign`, `report` and `role` types at `/causes`, `/campaigns`, `/impact` and `/volunteer` (the contract's schemas merged over `like: post`), 3 causes with outcomes and gift examples, a live and an ended campaign with goals (end dates relative to the seed day), 2 impact reports with stats and a PDF, 3 volunteer roles (no checks, DBS, background), the kit's 17 pages incl. donate, thanks and manage with the `donations` anchor block and apply at `/get-involved/apply` (a `charity-page` type, `like: page`), news; photos from Pexels, free to use (see `charity/media/CREDITS.md`) |
| `directory` | a local business directory for an invented town | `listing`, `category` and `area` types at `/places/{slug}`, `/category/{path}` and `/area/{path}` (the directory contract's schemas merged over `like: post`, no archives: the kit's pages own them), 24 places in 13 nested categories and 8 areas with hours, features, price range, logos and galleries (one temporarily closed, one closed, two home-based trades shown by area only), linked by entry references; 2 guides; no menus or kit pages (the kit makes them) and no reviews, claims or placements (plugin data); synthetic images generated for this repository (see `directory/media/CREDITS.md`) |
| `jobs` | a design and product job board for the North | `listing` and `company` types at `/jobs/{slug}` and `/companies/{slug}` (the jobs contract's schemas merged over `like: post`, no archives: the kit's pages own `/jobs` and `/companies`), 24 jobs (17 open incl. 4 featured, 4 closed, 3 filled; 9 remote, 8 hybrid, 7 on-site; full-time, part-time, contract and internship; a salary on every job, two day rates; 4 apply by link) for 8 invented companies with generated logo tiles (one without a logo), 3 career-advice posts, home fallback, about and pricing copy; the kit's other pages are not seeded; synthetic images generated at seed time (no files) |
| `tours` | an independent walking-tour operator in an invented harbour city | `tour` and `guide` types at `/tours/{slug}` and `/guides/{slug}` (the tours contract's schemas merged over `like: post`, with the archives at `/tours` and `/guides`), 5 tours with every contract field (summary, description, photos, highlights, route stops, meeting point, price from, languages, who it suits, included, not included, what to bring, accessibility, guides), 3 guides, 3 meeting points, 10 content pages (private tours, reviews, about, FAQ, meeting points, contact, booking terms, cancellation policy, privacy), 3 stories; no schedules (event-tickets data: a site with the plugin adds them, e.g. "Daily 18:00, Sat also 10:00"); photos from Unsplash, free to use (see `tours/media/CREDITS.md`) |
| `trades` | a multi-trade home services firm in an invented town | `service`, `service-area` and `project` types at `/services/{slug}`, `/areas/{slug}` and `/projects/{slug}` (the service-booking and quotes contracts' schemas merged over `like: post`; `/areas` and `/projects` are pages), 7 services in 5 categories with time and from price (2 bookable), 4 areas with towns, postcode prefixes and local text, 4 projects with 2 before/after pairs each, the kit's 13 content pages (plugin pages come with the plugins), 6 reviews as testimonials, a business block with phone, hours and an emergency line; generated images (see `trades/media/CREDITS.md`) |
| `clinic` | an invented three-discipline clinic (physiotherapy, dental hygiene, counselling) | `service`, `team-member` and `condition` types at `/treatments/{slug}`, `/practitioners/{slug}` and `/conditions/{slug}` (the service-booking and clinic contracts' schemas merged over `like: post`; the `service` archive is `/treatments`, `/practitioners` and `/conditions` are pages), 8 treatments in 4 categories with time and price, 5 practitioners with sample registration lines and generated portraits, 6 conditions linked to 2 treatments and their practitioners, the kit's 12 content pages incl. new patients, fees, video appointments and policies with blanks (booking and form pages come with the plugins), 3 posts, a business block; photos from Unsplash, free to use, and generated portraits (see `clinic/media/CREDITS.md`) |
| `photo` | an invented two-photographer studio (weddings, portraits, commercial) | `project` and `package` types at `/work/{slug}` and `/investment/{slug}` with their archives at `/work` and `/investment` (the photo kit contract's schemas merged over `like: post`), 6 stories (3 weddings, 2 portraits, 1 commercial) with galleries of 6-7 photos, venues and credited suppliers, 4 packages with from prices, category pages listing stories by category, process, about, reviews, journal with 4 posts, FAQ, licensing, terms, privacy, enquire and client galleries pages with placeholders (forms and galleries come with the kit and the plugin); 40 photos from Unsplash, free to use (see `photo/media/CREDITS.md`) |
| `courses` | a small online watercolour school | `course` and `lesson` types at `/courses/{slug}` and `/courses/{course}/{lesson}` with the archive at `/courses` (the members courses contract's schemas merged over `like: page` and `like: post`), 2 courses (a paid one with 14 lessons in 4 modules and 2 free previews, a free one with 6 lessons), all lessons except the two free previews locked to enrolled students (`access` tiers `enrolled`, one cut each), lesson slugs prefixed with their course slug, 2 instructors as people with monograms, about, FAQ, terms of sale, privacy and sign in, account, enrol and certificate placeholders (the members plugin replaces them; prices and offers are plugin data); photos from Pexels, free to use (see `courses/media/CREDITS.md`) |
| `agency` | an invented 24-person brand and web studio in Leeds | `project`, `service` and `job` types at `/work/{slug}`, `/services/{slug}` and `/careers/{slug}` (the agency contract's schemas merged over `like: post`, archives at `/work` and `/services`; `/careers` is a page), 6 case studies with results and quotes (one client anonymised, two featured), 5 services, 3 roles (one closed), the brief, application, contact and newsletter forms, the kit's 13 pages (the call scheduler comes with its plugin), 4 posts by team members; generated images and client logos (no files) |
| `saas` | Ledgerly, an invented invoicing product (the `landing` company) as a multi-page product site | `feature`, `customer` and `update` types at `/features/{slug}`, `/customers/{slug}` and `/changelog/{slug}` (the saas contract's schemas merged over `like: page` and `like: post`; the changelog has an RSS and Atom feed), 6 features, 4 customer stories with quotes and results, 8 updates over four months (new, improved and fixed, three with versions), pricing with a monthly and yearly switch, 4 plans and a comparison table, the waitlist, demo and contact forms, the kit's 11 pages (the call scheduler comes with its plugin), 3 posts by team members; generated images and logos (no files) |
| `firm` | Calder & Wren, an invented two-office law and tax practice (Leeds and Harrogate) | a `service` type at `/services/{slug}` with its archive (the firm contract's schema merged over `like: post`), the person type at `/people/{slug}` with six added fields (qualifications, education, languages, office, practice areas, booking link) through `person_schema`, 6 services with every field and a lead, 5 people (one without a booking link), 8 insights with bylines in 4 categories, the consultation and newsletter forms, the kit's 15 pages (the home and book pages carry the `reviews` and `appointments` sections, which render empty without those plugins), header and footer menus, a regulator line theme setting; generated portraits and images (no files) |
| `band` | Pale Harbour Club, an invented four-piece indie band | `release` and `video` types at `/music/{slug}` and `/videos/{slug}` (the band contract's schemas merged over `like: post`, no archives: the `music` and `videos` pages own `/music` and `/videos`), 4 releases (an 11-track album with lyrics and credits, an EP with a player address, a past single, a future single with a pre-save link; entries carry `days_ago` to match their dates, and the home `release_hero` is pinned to Salt Year because Glass Weather is newer), 6 videos, 4 news posts, the kit's 16 pages with the band section types (`release_hero`, `release_grid`, `show_list`, `video_grid`, `press_bio`, `press_photos`, `press_contacts`, `link_list`, `social_row`, `members_signup`; a theme without them renders an HTML comment), the booking form, and `fixtures/shows.json` with 8 upcoming and 4 past shows for a theme's dev script (the seeder installs no plugins; the members pages are placeholders); generated images (no files) |
| `conference` | Lanternfield Conf, an invented two-day, three-room web conference with a monthly meetup night | `session`, `speaker` and `sponsor` types at `/sessions/{slug}`, `/speakers/{slug}` and `/sponsors/{slug}` (the conference contract's schemas merged over `like: page`; `/sessions` is the archive, the `speakers` and `sponsors` pages list entries), 24 sessions over two days and three rooms (keynotes, talks, two workshops, a panel, lightning talks and 3 breaks spanning the rooms, days relative to the seed day), 18 speakers with abstract avatars, 8 sponsors in 3 tiers, the kit's 19 pages (agenda, my agenda, call for proposals and tickets are plain pages until the agenda and ticketing plugins are installed; the venue is a page with an address and a generated map), header and footer menus; generated images (no files) |
| `rentals` | Fernhollow Cabins, an invented owner of six holiday cabins and cottages in an invented valley | a `room` type "Homes" at `/homes/{slug}` (the stay-booking contract's Homes schema merged over `like: post`, no archive: the `homes` page owns `/homes`), 6 homes sleeping 2 to 10 with every 0.3 field set (`stay_kind: entire_place` on each, two dog-friendly, registration numbers marked "(example)", house guide text, area only, no street), the kit's 16 pages incl. the area, your hosts, book direct, FAQ and policies, and a `stay-page` type (`like: page`) with placeholders at `/book`, `/book/details`, `/book/confirmed`, `/my-booking`, `/my-stay`, `/check-in`, `/check-in/done` (the plugin replaces them), header and footer menus; no rates or bookings (plugin data); generated images (see `rentals/media/CREDITS.md`) |
| `association` | Allied Timber Guild, an invented trade association for British timber businesses | a `resource` type at `/resources/{slug}` (the association contract's schema merged over `like: post`), a `members_directory` block with 12 sample members at `/directory` and three `members_profile` pages under it (an `association-page` type, `like: page`, seed only; one with the members-only note, one that shows the signed-in member view with email and phone, one "not listed" that is not in the results), 8 resources (3 for members, each with a cut; a sample PDF), 6 posts in News, Policy and Consultations (one for members), 4 events on a plain page, a board page with a `team` block, `members_pricing`, `members_signin` and `members_account` placeholders in the members plugin's own content shapes (the members plugin replaces them), governance, partners, contact and legal pages; generated images and an invented PDF (see `association/media/CREDITS.md`) |
| `museum` | Saltmarsh Museum & Gallery, an invented small town museum and gallery on an estuary | `exhibition`, `object`, `maker`, `appeal` and `admission` types at `/exhibitions/{slug}`, `/collection/{slug}`, `/collection/makers/{slug}`, `/support/appeals/{slug}` and `/{slug}` (the museum contract's schemas merged over `like: post`; archives at `/exhibitions`, `/collection`, `/collection/makers` and `/support/appeals`) and `product` at `/products/{slug}` (cart's fields, archive `/shop`), 4 exhibitions (now, coming soon and ticketed, always on, past; dates relative to the seed day), 12 objects across every rights and display value (one human-remains record with a content note and no images, one linked to its print), 4 makers, 1 appeal with a goal, 4 products, the `tickets` admission entry, the kit's 29 pages (donate, membership and cart pages are placeholders the plugins replace; the three `museum-page` entries hold the nested donate paths), 3 stories; no plugin data; committed generated images (see `museum/media/CREDITS.md`); home uses built-in hero/entry_list blocks so the seed runs on any theme |
| `winery` | Mossfield Estate, an invented winery with a cider and a gin line | `product`, `experience`, `space` and `menu` types at `/products/{slug}` (archive `/shop`), `/tastings/{slug}`, `/private-events/{slug}` and `/pouring/{slug}` (the cart and table-booking contracts' schemas merged over `like: post`; the `tastings`, `private-events` and `pouring` pages own their archives), 3 tastings with price options and an 18+ confirmation, 2 private spaces, this week's tasting list with strength and allergens (one sold out), 8 products in wine, sparkling, cider and spirits (specs, variants, a compare-at price, cans sold in fours, a collection-only magnum, an age confirmation), the kit's 12 content pages (club tiers, events and reviews are plain copy until the plugins are installed) and the booking, cart and club placeholders, contact and trade forms, header and footer menus; generated images (see `winery/media/CREDITS.md`) |
| `venue` | Wrenfold Barns, an invented barn and orchard wedding and event venue near an invented town | `space`, `package` and `story` types at `/spaces/{slug}`, `/packages/{slug}` and `/stories/{slug}` (the venue contract's schemas merged over `like: post`, with archives; the `spaces`, `packages` and `stories` pages list entries), 4 spaces with capacities per layout (one exclusive use), 4 packages, 4 real weddings with season, guests, space and supplier credits, the kit's 18 core pages and both menus (forms, `/dates` and `/quote` come with the kit and the quotes plugin); seasons and day prices are Prices page copy only, enter them in Quotes > Prices on a fresh install: Threshing Barn 2027, VAT included, Peak (May to Sep) Mon to Wed £4,150, Thu and Sun £5,800, Fri £7,200, Sat £7,900; Mid (Apr, Oct) £3,500, £4,900, £5,800, £7,000; Quiet (Nov to Mar) £3,000, £3,900, £4,450, £5,650; 31 Dec and bank holidays as Saturday; generated images (no files) |
| `podcast` | The Long Proof, an invented interview podcast about small bakeries | `guest` and `episode` types at `/guests/{slug}` and `/episodes/{slug}` with their archives (the podcast contract's schemas merged over `like: post`), 2 hosts as people with bylines, 5 guests with role and links, 10 episodes over 2 seasons (a trailer, 8 full episodes and a paid bonus with a cut) with show notes and timestamps, transcripts, guests linked by entry references and a silent mp3 each (one carries the imported `guid`, `audio_bytes` and `audio_type`), the home, listen, support, about, advertise, be a guest, contact, privacy and terms pages with the guest and sponsor forms, header and footer menus; the home and listen pages use the podcast sections (`episode_hero`, `episode_list`, `listen_links`), which a theme without them skips; no members data or feed (plugin data); generated images and silent audio (see `podcast/media/CREDITS.md`) |
| `club` | Kestrel Park FC, an invented football club in an invented town | `team`, `venue`, `class` (Sessions) and `instructor` (Coaches) types at `/teams`, `/venues`, `/training/{slug}` and `/coaches` (the club contract's schemas merged over `like: post`, plus the `class-booking-page` type), 7 teams (senior, women's, 3 junior, walking football) with sponsors on some, 2 venues, 5 training sessions, 3 coaches, 5 sponsors as logo images, the kit's 25 pages (fixtures, results, tables, join, sign in, account, training, prices and book are plain pages: the plugins' sections appear once they are installed; safeguarding and policies carry placeholder text), 6 news posts in 3 categories, header and footer menus; no `match` entries (Fixtures owns that type): `fixtures/` holds a half season as import CSVs and the results to enter; generated images (see `club/media/CREDITS.md`) |
| `cowork` | Larchwood Workrooms, an invented coworking space with one location | a `space` type at `/spaces/{slug}` with its archive at `/spaces` and a `location` type at `/locations/{slug}` (the cowork contract's schemas merged over `like: post`, plus the `class-booking-page` type), 6 spaces (4 bookable rooms, a private office, a desk area) linked to the location, plans as text with included and extra rows on `/pricing`, day pass and meeting room pages, private offices with the office enquiry form, virtual office, events and member quotes as page text, FAQ, house rules, policies; the plugin pages (`/pricing`, `/day-pass`, `/meeting-rooms`, `/book`, `/signin`, `/account`) are `class-booking-page` entries with intro text the plugin's sections join once it is installed; no plugin data; generated images (see `cowork/media/CREDITS.md`) |
| `parish` | St Aidan's, an invented Anglican-style parish church in an invented town | `sermon`, `sermon-series`, `group` and `notice` types at `/sermons/{slug}`, `/series/{slug}`, `/groups/{slug}` and `/notices/{slug}` with their archives (the parish contract's schemas merged over `like: post`) and a `nested-page` type (`like: page`, `/{path}`) for `/about/*`, `/life-events/*` and `/donate/*`, 9 sermons in 3 series with 3 speakers and 5 books (series picked by entry reference; no audio), 7 groups (6 weekdays and one that varies) (5 audiences, one closed), 4 weekly notices with a PDF each, 2 clergy and 2 staff as people, the visit, group-join, enquiry, prayer, contact and newsletter forms, the kit's 28 pages with the parish section types (`welcome_hero`, `visit_cta`, `sermon_latest`, `event_upcoming`, `give_cta`, `page_cards`, `live_player`, `week_times`; a theme without them renders an HTML comment) plus static times and events lists, the donations and members pages as plain pages with a note, header and footer menus, and `fixtures/` with a week of services (a Portuguese service, a holiday skip, a changed time), 3 events and a donations settings snapshot for a theme's dev script; generated images and invented PDFs (see `parish/media/CREDITS.md`) |

## Format

```jsonc
{
  "owner": {"email": "...", "name": "...", "password": "...",    // the sign-in --serve prints
            "job_title": "...", "short_bio": "...", "bio": "...", // optional: the owner's own author profile
            "on_team": true, "photo": ""},                       // "photo": "" = monogram instead of the generated
                                                                 // avatar; the admin asks for a photo at the next sign-in
  "site": {"name": "...", "tagline": "...", "colour": "#1f5f8b", // setup wizard + primary colour
           "header_button": {"text": "Subscribe", "url": "/subscribe"}}, // optional: Settings > Theme header button
  "business": {"name": "...", "type": "LocalBusiness",          // optional: business details (Settings > Business).
               "phone": "...", "hours": "Mon-Sat 9:00-18:00",   // phone, hours (free text) and address go to
               "address": {"street": "...", "city": "...",     // their own settings; type is the business type;
                           "postal_code": "...", "country": "..."},
               "email": "...", "currency": "GBP",              // every other key is copied into the business
               "opening_hours": [{"days": ["Monday"], "opens": "09:00", "closes": "18:00"}],
               "contact_points": [{"type": "sales", "name": "WhatsApp", "phone": "+44 ..."}]}, // profile as is (not validated)
                                                               // business does not resolve {{media:...}} references
  "media": [                                                   // generated PNGs, uploaded to the library;
    {"name": "hero.png", "w": 1600, "h": 1000,                 // "{{media:hero.png}}" anywhere below
     "colours": ["#a", "#b", "#c"], "style": "arcs"},          // becomes its URL. style: arcs, dots,
    {"name": "hero.jpg", "file": "media/hero.jpg"}             // stripes, grid. Or a committed file next
  ],                                                           // to the seed, uploaded as is
                                                               // "{{date:+21}}" anywhere below becomes today
                                                               // plus 21 days (YYYY-MM-DD; -N for the past)
  "schemas": [                                                 // extra content types (copy the fields
    {"slug": "doc", "name": "Doc", "like": "page",             // of "like"); settings = routing
     "settings": {"url_pattern": "/docs/{slug}", "archive_path": "/docs"},
     "schema": {"properties": {...}, "required": [...]}}       // optional; properties are added to those of
                                                               // like; its other keys replace like's
  ],
  "categories": [{"slug": "news", "name": "News"}],
  "forms": [{"slug": "contact", "name": "Contact",             // optional: made through the admin and set
             "description": "...",                              // active; "fields" and "settings" as the form
             "fields": [{"type": "text", "name": "name"}],      // designer saves them; a field without an
             "settings": {}}],                                  // "id" gets its name as id; an existing form is kept
  "person_schema": {"settings": {"url_pattern": "/people/{slug}"}, // optional: fields and URL of the built-in
                    "schema": {"properties": {"office": {"type": "string", "title": "Office"}}, // person type, saved
                               "x-hm-order": ["office"]}},       // through Settings > Content types (existing
                                                                 // fields kept; a set-up site gets only the
                                                                 // missing fields and keeps its settings)
  "people": [{"name": "...", "slug": "...", "job_title": "...",  // optional: author profiles that are not
              "short_bio": "...", "photo": "{{media:x.png}}",    // users (/author/<slug>, or the person_schema
              "on_team": true,                                   // url_pattern); entries take "byline": "<slug>";
              "office": "Leeds"}],                               // on_team (true or false) feeds a theme's team rail;
                                                                 // any other key is an attribute (a person_schema field)
  "pages": [
    {"home": true, "name": "Home", "sections": [               // the homepage
      {"id": "hero", "type": "hero", "content": {...}}         // any section of the built-in library;
    ]},                                                        // fields: its schemas/<type>.json
    {"slug": "about", "name": "About", "description": "...",
     "sections": [...]}                                        // or "content": "<p>html</p>"
  ],
  "posts": [{"name": "...", "days_ago": 3, "category": "News", "category_slug": "news",
             "excerpt": "...", "featured_image": "{{media:x.png}}", "content": "<p>...</p>",
             "comments": [                                     // optional, on any page, post or entry:
               {"author": "...", "hours_ago": 20, "body": "<p>...</p>",  // turns comments on for the
                "replies": [{"site_author": true, ...}]}]}],   // site; site_author = the owner's reply
  "entries": {"doc": [{"name": "...", "slug": "...", "content": "...", "parent": "<slug>"}],
              "listing": [{"name": "...", "attributes": {      // "{{entity:<slug>}}" in attributes becomes
                "contact": ["{{entity:sarah-hale}}"]}}]},      // the id of an earlier entry (a reference)
  "menus": {                                                   // header, footer, sidebar
    "header": [{"label": "...", "page": "<slug>"},             // page, archive (schema slug), url
               {"label": "...", "archive": "post"},
               {"label": "...", "url": "/x", "children": [...]}]
  },
  "theme_settings": {"<theme>": {"key": "value"}},             // optional: stored theme settings
  "screenshot": "/",                                           // the registry preview (1440x900)
  "shots": [{"name": "home", "path": "/"},                     // checked and shot at desktop + mobile
            {"name": "not-found", "path": "/nope", "status": 404}]
}
```

`{{entity:<slug>}}` inside an entry's attributes becomes the id of an entry
created earlier in the seed (people, pages, posts, then `entries` in key order,
so list referenced types first); an unknown slug stops the seed.

A site that finished its setup wizard (a kit-applied site) only gets what is
missing: types, forms, pages and entries that already exist (by slug; an entry
without a slug, by name) and menus that already have items are kept as they are,
and the setup wizard, name, tagline, header button, business and theme settings
are left alone, as are the person type's settings and the person fields that exist. A fresh site replaces its default menus and home page as before.

The seeder signs in as the seed's `owner` and creates that user when it is
missing, so a seed loaded on a set-up site adds that sign-in and sets that user's
profile name and photo (use a test site). A site type whose kit makes the pages
may ship a cars-only (entries-only) file next to `seed.json`, as
`dealer/cars.json`: the `owner`, `site`, the `media` its entries use and the
`entries`. It needs the kit's content type, so it fails on a site without the
kit; `seed.json` stays the standalone site type. The seeder uploads every
`media` item on each run, so load `cars.json` once per site. The stock pages
show "0 cars" for about a minute after the load, until the listings plugin
indexes the new entries. After changing the cars in
`seed.json`, regenerate it from `site-types/dealer` and check `git diff
site-types/dealer/cars.json`:

```sh
jq --indent 1 '([.entries | .. | strings | scan("\\{\\{media:([^}]+)\\}\\}")[0]] | unique) as $used
  | {owner, site: {name: .site.name, colour: .site.colour},
     media: [.media[] | select(.name as $n | $used | index($n))], entries}' seed.json > cars.json
```

Checking a seed against a plugin contract: the seeded kit types copy the
plugin's `contract/<slug>.json` fields (properties, required, `x-hm-order`,
settings). `scripts/check-seed-contract.sh <type> <path to the plugin's contract
dir> [<forms dir>]` diffs them and exits 1 on a mismatch; with a forms
directory each form file must equal the seed's form of that slug. It needs a checkout of the plugin,
so CI does not run it; `scripts/test-check-seed-contract.sh` tests the script.

All content is invented for the sample (names, companies, people, homes,
addresses on reserved example domains and numbers). Where a sample uses the
name of a real town, as `realty` does, it is only a fictional setting. Images
are generated, or committed: photos for `hotel` (credits in
`hotel/media/CREDITS.md`), photos for `blog` (`blog/media/CREDITS.md`), synthetic illustrations for `realty`
(`realty/media/CREDITS.md`), `dealer` (`dealer/media/CREDITS.md`) and `directory`
(`directory/media/CREDITS.md`), generated images for `studio`
(`studio/media/CREDITS.md`), generated images for `cowork`
(`cowork/media/CREDITS.md`), `restaurant`, `jobs`, `agency`, `saas`, `firm`, `band`, `conference`, `venue` and `club` (no files), photos for `salon`
(`salon/media/CREDITS.md`), photos for `charity`
(`charity/media/CREDITS.md`) and photos for `publisher`
(`publisher/media/CREDITS.md`) and photos for `tours`
(`tours/media/CREDITS.md`), generated images for `trades`
(`trades/media/CREDITS.md`), and photos and generated portraits for `clinic`
(`clinic/media/CREDITS.md`), photos for `photo` (`photo/media/CREDITS.md`), photos for `courses` (`courses/media/CREDITS.md`), generated images for `rentals` (`rentals/media/CREDITS.md`), generated images for `winery` (`winery/media/CREDITS.md`), an invented PDF for `association` (`association/media/CREDITS.md`), synthetic illustrations for `museum` (`museum/media/CREDITS.md`) and silent audio for `podcast` (`podcast/media/CREDITS.md`), invented PDFs for `parish` (`parish/media/CREDITS.md`); nothing is fetched at seed time.
