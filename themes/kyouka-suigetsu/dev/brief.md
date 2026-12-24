# Kyouka Suigetsu: design brief

- Name: kyouka-suigetsu (prefix `ks`)
- Site type: saas
- One line: A product-marketing theme for software sites: app buttons in the header, pricing cards with a no-JS period switch and compare table, a date-first changelog, feature and customer pages.

## Vibe

"Flower in a mirror, moon on water": calm, precise, reflective.

## Palette

Light: background `#F7F8FA`, surface `#FFFFFF`, ink `#0E1726`, muted `#5B6576`, line `#DDE2EA`,
primary `#3B5BDB` (owner-replaceable), moon accent `#B08A2E` (popular badge, "New" tag).

Dark: background `#0B111C`, surface `#121A28`, ink `#E6EAF2`, muted `#9AA5B8`, line `#243045`,
primary `#8DA2FB`.

## Type

Headings Schibsted Grotesk, body Figtree (both OFL, self-hosted variable fonts).

## Signature details

1. The hero product shot sits on a hairline "horizon" with a soft CSS reflection below it
   (gradient mask, reduced-motion safe, no extra image).
2. The changelog: date column in tabular numerals, version in a thin pill, kind labels as small
   outlined tags.
3. The "Most popular" pricing tier lifts with a primary top rule.

## Layouts owned

`base`, `home`, `404`, `archive-feature`, `single-feature`, `archive-customer`,
`single-customer`, `archive-update`, `single-update`. Core sections are restyled with CSS only.

## Settings (nine keys)

`color_mode`, `density`, `app_signin_label`, `app_signin_url`, `app_signup_label`,
`app_signup_url`, `status_url`, `offer_currency`, `app_category`.

## Out of scope

Checkout, live chat, third-party scripts.
