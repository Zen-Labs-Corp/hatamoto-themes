// Dev only. Proves the cowork pieces stay off sites whose space type is not the cowork one
// (venue, restaurant, winery use seated/standing/size_sqm): no Day pass / Book a room bar, no Book button
// on a space card, no "Book this room" region, on the home page, the space archive and every space page.
// Usage: node themes/kasumi/dev/check-cowork-scope.mjs <base> <archive path, e.g. /spaces>
// Run the site first: scripts/dev-site.sh venue themes/kasumi --serve
const [base, archive] = process.argv.slice(2);
if (!base || !archive) { console.error('usage: check-cowork-scope.mjs <base> <archive path>'); process.exit(64); }
const BASE = base.replace(/\/$/, '');
const get = async (path) => {
  const r = await fetch(BASE + path);
  if (r.status !== 200) { console.error(`${path}: status ${r.status}`); process.exit(1); }
  return r.text();
};
const arch = await get(archive);
const spaces = [...new Set([...arch.matchAll(/href="(\/[^"#?]+\/[^"#?/]+)"/g)].map((m) => m[1]).filter((p) => p.startsWith(archive + '/')))];
const pages = ['/', archive, ...spaces];
const bad = [];
for (const p of pages) {
  const html = await get(p);
  for (const needle of ['km-bar--cowork', 'km-space-card__book', 'Book this room', 'km-space__book']) if (html.includes(needle)) bad.push(`${p}: has ${needle}`);
}
console.log(`${pages.length} pages (${spaces.length} space pages)`);
if (!spaces.length) bad.push(`${archive}: no space page found`);
if (bad.length) { console.error(bad.join('\n')); process.exit(1); }
console.log('no cowork markup outside cowork sites');
