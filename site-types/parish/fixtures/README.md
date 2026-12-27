# Parish fixtures

Data a theme's dev script can use for what plugins render. All names, venues and people
are invented. The dates are illustrative (Easter week 2027): fixed in the files and not
shifted at seed time. The seeder never reads this folder.

## services.json

```json
{"window_days": 7, "rows": [ ... ], "skipped": [ ... ], "events": [ ... ]}
```

- `rows`: one object per service occurrence, with the values a week-of-services list
  prints: `date`, `weekday`, `time`, `title`, `category`, `tags` (badges), `venue`,
  `changed`, `previous_time` and `status`.
- `skipped`: dates a regular service does not run, with a `reason`.
- `events`: three items in the shape a plugin hands to a theme's list section: `title`,
  `url`, `excerpt`, `image`, `published_at` (start, UTC) and `attrs`, a map of strings
  (`when`, `start_at`, `end_at`, `all_day`, `time_zone`, `venue_name`, `status`).

| Case | Where |
|---|---|
| A tagged service | Sunday 17:30 "Missa em português", tag `Português` |
| A skipped date | Morning Prayer, Easter Monday 29 March |
| A changed time | Wednesday Holy Communion, 10:30 moved to 12:00 |

## donations.json

The settings an owner enters in Donations after applying the kit: currency, frequencies,
amounts, Gift Aid and three funds (`/donate?for=<fund>` deep links). It is a settings
snapshot, not plugin markup.

## Why files and not seeded entries

The seeder installs no plugins, so a dev site has no service times, events or donations.
The seed's `/`, `/times` and `/events` carry static `content` sections with ids
`times-static` and `events-static` (the same times and events as plain html), so those
pages are not empty on a bare site. A theme that renders the sections itself can drop
them in its own `dev/seed.json`, otherwise both blocks show.

## Plugin pages

These pages are plain pages with a one-line note; the plugin's section replaces the note
once it is installed.

| Page | Plugin |
|---|---|
| `/donate`, `/donate/thanks`, `/donate/manage` | donations |
| `/subscribe`, `/signin`, `/welcome`, `/account` | members |
