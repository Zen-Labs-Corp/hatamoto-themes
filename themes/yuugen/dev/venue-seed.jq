# Venue dev seed: site-types/venue/seed.json plus the yuugen venue blocks and shots.
#   jq -f themes/yuugen/dev/venue-seed.jq site-types/venue/seed.json > /tmp/yg-venue.json
(.pages[] | select(.home == true) | .sections) |= (
  [.[0], {"id":"yg-dc","type":"date_check_bar","content":{"unitsLabel":"Guests","buttonLabel":"Check your date"}}]
  + [{"id":"yg-sg","type":"space_grid","content":{"heading":"Spaces","linkLabel":"All spaces","linkUrl":"/spaces"}},
     {"id":"yg-pc","type":"package_cards","content":{"heading":"Packages","currency":"GBP","linkLabel":"All packages","linkUrl":"/packages"}},
     {"id":"yg-sc","type":"story_cards","content":{"heading":"Real weddings","linkLabel":"All real weddings","linkUrl":"/stories"}},
     {"id":"yg-vt","type":"video_tour","content":{"heading":"Take the tour","intro":"Three minutes across the barns and the orchard.","length":"3 min","videoUrl":"https://video.example/wrenfold-tour","poster":"{{media:hero-barns.png}}","posterAlt":""}}]
  + .[1:])
| (.pages[] | select(.slug == "spaces") | .sections) += [{"id":"yg-ct","type":"capacity_table","content":{"heading":"Capacities"}}]
| (.pages[] | select(.slug == "suppliers") | .sections) += [{"id":"yg-sl","type":"supplier_list","content":{"heading":"Suppliers our couples used"}}]
| .entries.space |= map(if .slug == "threshing-barn" then .attributes.video_url = "https://video.example/threshing-barn" else . end)
| .theme_settings.yuugen.page_title_h1 = true
| .pages += [
    {"slug":"yg-kit-prices","name":"Prices","sections":[{"id":"ykp","type":"content","content":{"headline":"Prices","body":"<p>Hire is priced by season and day.</p>"}},{"id":"ykc","type":"cta","content":{"headline":"Ready to talk numbers?","buttonText":"Enquire","buttonUrl":"/enquire"}}]},
    {"slug":"yg-kit-faq","name":"FAQ","sections":[{"id":"ykf","type":"faq","content":{"heading":"Questions","variant":"accordion","faqs":[{"question":"Can we have the venue to ourselves?","answer":"<p>Yes, with exclusive use.</p>"}]}}]}]
| .shots += [{"name":"suppliers","path":"/suppliers"},{"name":"stories","path":"/stories"},{"name":"space-the-orchard","path":"/spaces/the-orchard"},{"name":"package-summer-feast","path":"/packages/summer-feast"},{"name":"thank-you","path":"/thank-you"},{"name":"kit-prices","path":"/yg-kit-prices"},{"name":"kit-faq","path":"/yg-kit-faq"}]
