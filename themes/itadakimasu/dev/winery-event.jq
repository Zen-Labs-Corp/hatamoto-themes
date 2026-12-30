# Dev only. Adds a calendar-event content type (the event-calendar plugin's field names, no plugin
# needed) and four events to the winery seed, so the winery run has event pages that go through
# layouts/single-calendar-event.html, plus one page of sections without a hero (the h1 check). Used by dev/check.sh.
# jq -f themes/itadakimasu/dev/winery-event.jq site-types/winery/seed.json > /tmp/winery-event.json
.schemas += [
  {"slug": "calendar-venue", "name": "Venues", "like": "post", "settings": {"url_pattern": "/venue/{slug}"}},
  {"slug": "calendar-event", "name": "Events", "like": "post", "settings": {"url_pattern": "/{slug}"},
   "schema": {"type": "object", "title": "Event", "properties": {"venue": {"type": "array", "title": "Venue", "items": {"type": "string"},
     "x-entity-schema": "calendar-venue", "x-multiple": false, "maxItems": 1}}}}]
| .pages += [{"slug": "tasting-notes", "name": "Tasting notes", "description": "A page of sections with no hero: dev/check-h1.sh checks it still gets one h1.",
   "sections": [{"id": "intro", "type": "content", "content": {"headline": "How to taste", "body": "<p>Look, swirl, smell, sip.</p>"}}]}]
| .entries["calendar-venue"] = [
  {"name": "The Cellar Door", "slug": "cellar-door", "days_ago": 30, "attributes": {"address": "1 Press Lane", "city": "Wealdbridge"}}]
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
     "previous_start_at": "{{date:+16}}T00:00:00Z", "ticket_url": "/events", "ticket_availability": "free"}},
  {"name": "Blending evening", "slug": "blending-evening", "days_ago": 30,
   "content": "<p>Blend your own bottle with the maker.</p>",
   "attributes": {"start_at": "{{date:+12}}T19:00:00Z", "event_status": "scheduled", "venue": ["{{entity:cellar-door}}"]}},
  {"name": "Harvest weekend", "slug": "harvest-weekend", "days_ago": 30,
   "content": "<p>Three days of picking and pressing.</p>",
   "attributes": {"start_at": "{{date:+30}}T00:00:00Z", "end_at": "{{date:+32}}T00:00:00Z", "all_day": true, "event_status": "scheduled", "time_zone": "America/Los_Angeles"}}
]
| .shots += [{"name": "event", "path": "/harvest-supper"}, {"name": "event-allday", "path": "/cider-pressing"}, {"name": "event-venue-ref", "path": "/blending-evening"}, {"name": "event-multiday", "path": "/harvest-weekend"}]
