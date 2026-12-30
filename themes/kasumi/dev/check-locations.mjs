// Dev only. Proves a location_card section lists every location, not only the first.
// Usage: node themes/kasumi/dev/check-locations.mjs <base> <path of a page with the section, e.g. /> <expected count>
// Run the site first: scripts/dev-site.sh cowork themes/kasumi --serve
const [base, path, want] = process.argv.slice(2);
if (!base || !path || !want) { console.error('usage: check-locations.mjs <base> <path> <count>'); process.exit(64); }
const r = await fetch(base.replace(/\/$/, '') + path);
if (r.status !== 200) { console.error(`${path}: status ${r.status}`); process.exit(1); }
const html = await r.text();
const got = (html.match(/class="km-loc-card__title"/g) || []).length;
console.log(`${path}: ${got} location cards, want ${want}`);
process.exit(got === Number(want) ? 0 : 1);
