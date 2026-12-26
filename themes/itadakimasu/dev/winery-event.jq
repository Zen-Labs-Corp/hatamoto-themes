# Dev only. Adds a calendar-event content type (the event-calendar plugin's field names, no plugin
# needed) and two events to the winery seed, so the winery run has event pages that go through
# layouts/single-calendar-event.html. Used by dev/check.sh.
# jq -f themes/itadakimasu/dev/winery-event.jq site-types/winery/seed.json > /tmp/winery-event.json
.schemas += [{"slug": "calendar-event", "name": "Events", "like": "post", "settings": {"url_pattern": "/{slug}"}}]
| .entries["calendar-event"] = [
  {"name": "Harvest supper", "slug": "harvest-supper", "days_ago": 30,
   "excerpt": "A long-table supper in the barn, four courses cooked over fire.",
   "featured_image": "{{media:tasting-barn.webp}}",
   "content": "<p>Four courses cooked over fire, with a glass of each wine. Seats are limited.</p>",
   "attributes": {"start_at": "{{date:+9}}T18:30:00Z", "end_at": "{{date:+9}}T22:30:00Z", "event_status": "scheduled",
     "venue_name": "The Barn", "venue_address": "Mossfield Estate", "venue_city": "Wealdbridge",
     "price": "£65", "ticket_availability": "few_left", "lineup": ["Four courses", "Wines poured by the maker"],
     "description": "Bring a jumper: the barn doors stay open until the fire is lit."}},
  {"name": "Cider pressing day", "slug": "cider-pressing", "days_ago": 30,
   "content": "<p>Help bring in the first apples and take home a bottle of the new juice.</p>",
   "attributes": {"start_at": "{{date:+23}}T00:00:00Z", "all_day": true, "event_status": "rescheduled",
     "previous_start_at": "{{date:+16}}T00:00:00Z", "ticket_url": "/events", "ticket_availability": "free"}}
]
| .shots += [{"name": "event", "path": "/harvest-supper"}, {"name": "event-allday", "path": "/cider-pressing"}]
