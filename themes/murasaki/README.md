# Murasaki

Studio theme for agencies and advisory firms. Oversized type, hairline index rows, numbered sections and one vermilion accent.

![Murasaki](assets/screenshot.png)

A theme for [Hatamoto](https://hatamoto.dev), built for business sites.

## Install

From the registry: **Theme > Themes > Available themes**, then **Install**, **Preview**
and **Activate**. From a terminal on the server:

```sh
hatamoto package install murasaki-<version>.hmp
hatamoto theme activate murasaki
```

Layouts and sections the theme does not ship come from the built-in theme, so every
page keeps rendering.

## Settings

**Theme > Themes > Murasaki > Settings**:

| Setting | Type | Default | What it does |
| --- | --- | --- | --- |
| Colour mode (`color_mode`) | `light`, `dark`, `auto` | `auto` | what a first visit shows; `auto` follows the visitor's system; the header toggle still switches and is remembered |
| Spacing (`density`) | `comfortable`, `compact` | `comfortable` | `compact` tightens the space between sections |
| Footer wordmark (`footer_wordmark`) | on/off | on | the site name as a giant wordmark in the footer |
| Section numbers (`section_numbers`) | on/off | on | prefixes section eyebrows with `01 /`, `02 /` and so on |
| Header button label (`header_cta_label`) | text | empty | shows a button in the header; empty means none; a button set in the site menu always wins |
| Header button address (`header_cta_url`) | text | `/contact` | where the header button goes |
| Hero accent (`hero_accent`) | on/off | on | the last sentence of the home headline in the accent colour |
| Show “Powered by Hatamoto CMS” (`show_credit`) | on/off | on | the link to hatamoto.dev after the copyright in the footer |
| Regulator line (`regulator_line`) | text, at most 200 | empty | a line in the footer under the copyright, for example "Authorised and regulated by ..., number ..."; empty hides it |

## Agency sites

murasaki reads three content types when a site has them; each block shows only when its attribute is set, so a site without them looks as before.

- `project` (`/work`): `client`, `industry`, `services` (service slugs), `year`, `results` (value and label pairs), `quote` (text, name, role), `gallery`, `live_url`, `featured`, `anonymised`. An anonymised project shows its industry and never its client. Related work and a link to the next project (the next older one, wrapping to the newest) appear on projects with these details.
- `service` (`/services`): `summary`, `deliverables`, `timeline`, `from_price`, plus related work. Firm details, each shown only when set: `situations`, `process` (step and text), `fee_basis`, `what_to_bring`, `faq` (q and a), `lead` (a person slug); every service page ends with a "Book a consultation" link to `/consultation`.
- `person`: the profile page shows `job_title`, `office`, `expertise`, `qualifications`, `education`, `languages`, `bio` and the person's articles, with a booking button from the Appointments plugin when installed. A people list without a "see all" link filters by practice area with `?area=<service>`.
- `job` (`/careers/<role>`): `title`, `description`, `valid_through`, `employment_type`, `job_location_type`, `location`, `location_label`, `salary`.

How it behaves:

- **Work index.** When the site has a service type, the index shows a row of service links (`/work?service=<slug>`, the current one marked with `aria-current`) and lists featured projects first. This mode lists up to 100 projects without pagination; without services and featured projects the index is the plain paged list.
- **Closed roles.** The server has no "today", so the closing date is printed as text and a small script compares it with the visitor's date: it shows "Closed" and removes the Apply button. Without script the Apply button stays, so unpublish a role once it is filled.
- **Form steps.** A form whose first field is a heading and that has two or more headings becomes one step per heading, with a step counter, Back and Next. Required fields are checked before Next. Without script the form is one page and submits as usual.
- **Applying for.** On a page with a contact form, `?job=<role slug>` shows "Applying for <role>" when it names a published role; any other value shows nothing.

## Colours and fonts

**Theme > Colours and fonts** restyles the theme: Primary is the accent (the theme
darkens it slightly for fills and small text so text keeps AA contrast), the two font
pickers set the headings and body, and corners follow the radius. In dark mode
Background and Text from that page do not apply; Primary, fonts and corners apply in
both modes.

## Fonts

Self-hosted, no request to another host: Bricolage Grotesque (headings), Instrument
Sans (body) and IBM Plex Mono (labels), all SIL Open Font License 1.1.

## Develop

From the root of the `hatamoto-themes` repository:

```sh
scripts/dev-site.sh business themes/murasaki --serve   # a seeded local site with this theme, live reload
scripts/check.sh themes/murasaki --screenshot               # the full check: package, render, browser, screenshot
```

`dev/` is not part of the package.

## License

Apache-2.0, see [LICENSE](LICENSE).
