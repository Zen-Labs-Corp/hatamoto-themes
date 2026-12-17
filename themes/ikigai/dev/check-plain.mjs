// Dev only. Proves the salon layouts step aside for items without booking fields: a plain
// `service` / `team-member` schema must render through the post list and article, not the
// price list, person grid or entity page.
// Usage:
//   DEV_SITE_SEED=themes/ikigai/dev/plain-seed.json scripts/dev-site.sh business themes/ikigai --serve
//   node themes/ikigai/dev/check-plain.mjs <base>
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const problems = [];
const get = async (path) => {
  const r = await fetch(BASE + path);
  if (r.status !== 200) problems.push(`${path}: status ${r.status}`);
  return r.text();
};
const BOOKING = ['ik-pricelist', 'ik-people', 'ik-entity', 'ik-catalogue', 'ik-book-link', 'ik-days'];
for (const [path, must] of [['/services', 'SEO audit'], ['/services/seo-audit', 'We review your search presence'], ['/team', 'Sam Hart'], ['/team/sam', 'Sam runs the agency']]) {
  const h = await get(path);
  if (!h.includes(must)) problems.push(`${path}: missing "${must}"`);
  for (const c of BOOKING) if (h.includes(`class="${c}`) || h.includes(` ${c}`)) problems.push(`${path}: booking markup ${c} on a plain schema`);
}
for (const path of ['/services', '/team']) {
  const h = await get(path);
  if (!/hm-post|hm-card|ik-listing/.test(h)) problems.push(`${path}: no post list markup (ik-listing)`);
}
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('check-plain: OK');
