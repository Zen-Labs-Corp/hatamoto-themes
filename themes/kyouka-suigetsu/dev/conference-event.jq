# Dev only. Adds a calendar-event content type and one event to the conference seed, so the
# dev site has an event page that goes through layouts/single-calendar-event.html.
# jq -f themes/kyouka-suigetsu/dev/conference-event.jq site-types/conference/seed.json > /tmp/ks-conf-event.json
.schemas += [{"slug": "calendar-event", "name": "Events", "like": "page", "settings": {"url_pattern": "/events/{slug}"}}]
| .entries["calendar-event"] = [{"name": "Lanternfield Conf 2030", "slug": "lanternfield-conf-2030", "content": "<p>Two days, three rooms, one harbour.</p>"}]
