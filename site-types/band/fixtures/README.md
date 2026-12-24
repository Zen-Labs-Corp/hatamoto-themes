# Band fixtures

`shows.json` holds the twelve tour dates of the sample band, Pale Harbour Club. All
names, venues, people and addresses are invented; links use `example.com` hosts.
The dates are illustrative: they are fixed in the file and not shifted at seed time.

## shows.json

```json
{"upcoming": [ ...8 items... ], "past": [ ...4 items... ]}
```

Each item is one `BuilderDataItem` (the shape a plugin hands to a theme's list
section): `title`, `url`, `excerpt`, `image`, `published_at` (start, UTC) and `attrs`,
a map of strings with the names the event-calendar 0.9 item attrs use:
`when`, `start_at`, `end_at`, `all_day`, `time_zone`, `venue_name`, `venue_address`,
`ticket_url`, `ics_url`, `ticket_availability`, `availability_label`, `on_sale_at`,
`lineup` (joined with ` · `), `previous_when` and `status`. A sold-out show has no
`ticket_url`, as the plugin leaves the Tickets button out.

## Why a file and not seeded entries

The seeder installs no plugins, so a dev site has no events. A theme's dev script
can render `show_list` from this file. The seed's `/` and `/tour` carry a static
`content` section with id `shows-static` (the same shows as plain html) so those
pages are not empty on a bare site. A theme that renders `show_list` itself can
drop `shows-static` in its own `dev/seed.json`, otherwise both blocks show.

## Plugin pages

These four members pages are seeded as plain placeholder pages so the Join and
Account links do not 404. The members plugin replaces them on a live site:

| Page | Path |
|---|---|
| subscribe | `/subscribe` |
| signin | `/signin` |
| welcome | `/welcome` |
| account | `/account` |

The footer also links the calendar feed `/p/event-calendar/events.ics`, which the
event-calendar plugin serves.

## Coverage

| State | Where |
|---|---|
| on sale | most upcoming shows, the festival |
| few left | Northquay, and a past show |
| sold out (no Tickets button) | Millford upcoming, Brightwater past |
| not on sale yet (`on_sale_at`) | Eastmere |
| free | the in-store set |
| rescheduled (`previous_when`) | Cresby |
| cancelled | Pelling Sands |
| five-act billing | Saltmarsh Weekender |
