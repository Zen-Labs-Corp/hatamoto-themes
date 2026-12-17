// Dev only. Shoots every page of the place seed and the place fixture (dev/place-fixture.html)
// inside seed pages, and checks the place journeys.
// Usage: node themes/hinata/dev/shoot-place.mjs <base> <outdir> [--only=<regex on the shot id>]
// Run the site first, from the generated seed (see dev/README.md):
//   node themes/hinata/dev/place-seed.mjs
//   DEV_SITE_SEED=build/dev/hinata-place-seed.json scripts/dev-site.sh directory themes/hinata --serve
// Light and dark, 1440 and 390 wide (800 too for the search fixtures), plus scripts off. Fails on console errors, a wrong status,
// horizontal overflow, a missing or repeated h1, a place with hours but no hours table, and a page
// without data-hin-places on <html>.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const want = (id) => !only || new RegExp(only).test(id);
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/hinata-place-extra';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./place-fixture.html', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('../../../build/dev/hinata-place-seed.json', import.meta.url), 'utf8'));
const shotPath = (name) => {
  const s = seed.shots.find((x) => x.name === name);
  if (!s) throw new Error(`seed has no shot ${name}`);
  return s.path;
};
const PLACE = shotPath('place');
const withHours = new Set(seed.entries.listing.filter((e) => (e.attributes.hours || []).length).map((e) => `/places/${e.slug}`));
const problems = [];

// Seed pages, then fixture templates: [path, host selector, insert mode, template id].
const cases = {};
for (const s of seed.shots) cases[s.name] = { path: s.path, status: s.status || 200 };
const fx = {
  search: ['/', 'main', 'append'],
  'search-map': ['/', 'main', 'append'],
  'search-list': ['/', 'main', 'append'],
  'search-none': ['/', 'main', 'append'],
  signin: ['/', 'main', 'append'],
  claim: ['/', 'main', 'append'],
  account: ['/', 'main', 'append'],
  submit: ['/', 'main', 'append'],
  plans: ['/', 'main', 'append'],
  placed: [shotPath('category'), 'main', 'append'],
  latest: ['/', 'main', 'append'],
  reviews: [PLACE, 'main', 'append'],
  claimed: [PLACE, '.hin-place__head', 'append'],
  'place-msg': [PLACE, '.hin-place__rail', 'append'],
};
for (const [id, [path, host, mode]] of Object.entries(fx)) cases[`fx-${id}`] = { path, status: 200, host, mode, tid: id };
// A claimed place: the plugin's badge in the claim slot, then the message block in the rail.
cases['fx-place-msg-claimed'] = { path: PLACE, status: 200, host: '.hin-place__rail', mode: 'append', tid: 'place-msg', extra: ['<span class="lst-claimed">✓ Claimed</span>', '.hin-slot--claim'] };
const kind = (c) => (c.extra ? 'place-msg-claimed' : c.tid);

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function open(ctx, where, c) {
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  const resp = await page.goto(BASE + c.path, { waitUntil: 'networkidle' });
  if (!resp || resp.status() !== c.status) problems.push(`${where}: status ${resp && resp.status()}, want ${c.status}`);
  if (c.host) {
    const found = await page.evaluate(([html, tid, host, mode]) => {
      // The fixture's placeholder photo becomes a photo the site really serves.
      const photo = document.querySelector('img[src^="/media/"]');
      if (photo) html = html.split('/theme/assets/screenshot.png').join(photo.getAttribute('src'));
      const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
      const el = document.querySelector(host);
      if (!t || !el) return false;
      el.insertAdjacentHTML(mode === 'append' ? 'beforeend' : 'afterend', t.innerHTML);
      return true;
    }, [fixture, c.tid, c.host, c.mode]);
    if (found && c.extra) await page.evaluate(([html, host]) => document.querySelector(host).insertAdjacentHTML('beforeend', html), c.extra);
    if (!found) problems.push(`${where}: no host ${c.host} or template ${c.tid}`);
  }
  return page;
}

async function checkPage(page, where, c, w) {
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  if (c.status !== 200) return;
  if (!(await page.evaluate(() => document.documentElement.hasAttribute('data-hin-places')))) problems.push(`${where}: no data-hin-places on html`);
  const h1 = await page.locator('h1').count();
  if (h1 !== 1) problems.push(`${where}: ${h1} h1 elements`);
  const tid = kind(c);
  const cols = await page.evaluate(() => { const ul = document.querySelector('.lst-search:not(.lst-split) .lst-results.lst-grid'); return ul ? getComputedStyle(ul).gridTemplateColumns.split(' ').length : 0; });
  if (tid === 'search' && cols !== (w >= 1024 ? 3 : w >= 720 ? 2 : 1)) problems.push(`${where}: ${cols} result columns`);
  const wide = await page.evaluate(() => [...document.querySelectorAll('.lst-card img')].filter((i) => i.getBoundingClientRect().width > i.closest('.lst-card').getBoundingClientRect().width + 1).length);
  if (wide) problems.push(`${where}: ${wide} card images wider than the card`);
  if (w === 390 && c.host) {
    const bad = await page.evaluate(() => [...document.querySelectorAll('.hm-section > .lst')].filter((s) => { const r = s.getBoundingClientRect(); return r.left < 16 || r.right > innerWidth - 16; }).length);
    if (bad) problems.push(`${where}: ${bad} listings sections closer than 16px to the edge`);
  }
  if (tid === 'account') {
    const [del, main] = await page.evaluate(() => [document.querySelector('.lst-dash-delete button'), document.querySelector('.lst-dash-reply button')].map((b) => b && getComputedStyle(b).backgroundColor));
    if (!del || del === main) problems.push(`${where}: delete button looks like the primary action`);
  }
  if (tid === 'search') {
    const [m, n] = await page.evaluate(() => [document.querySelector('.lst-rating:not([aria-label])'), document.querySelector('.lst-name')].map((e) => getComputedStyle(e).color));
    if (m === n) problems.push(`${where}: "No reviews yet" is not muted`);
  }
  if (tid === 'place-msg' || tid === 'place-msg-claimed') {
    const vis = await page.evaluate(() => { const m = document.querySelector('.hin-place__msg'); return !!m && getComputedStyle(m).display !== 'none'; });
    if (vis !== (tid === 'place-msg-claimed')) problems.push(`${where}: message form ${vis ? 'shown' : 'hidden'} on a ${tid === 'place-msg-claimed' ? 'claimed' : 'unclaimed'} place`);
  }
  if (withHours.has(c.path) && !c.host && (await page.locator('table.hin-hours').count()) === 0) problems.push(`${where}: entry has hours but no table.hin-hours`);
}

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 800, 390]) {
    for (const [id, c] of Object.entries(cases)) {
      if ((w === 800 && !id.startsWith('fx-search')) || !want(id)) continue;
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await open(ctx, where, c);
      if (mode === 'dark' && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark' && c.status === 200) problems.push(`${where}: not dark`);
      await checkPage(page, where, c, w);
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      // The inserted block alone, so a long seed page does not hide it.
      if (c.host === 'main') await page.locator('main > :last-child').screenshot({ path: `${OUT}/${id}-${mode}-${w}-block.png` });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}

// Scripts off, 390 wide: every seed page still answers and keeps its h1 and hours.
for (const [id, c] of Object.entries(cases)) {
  if (c.host || !want(id)) continue;
  const where = `${id} nojs 390`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await open(ctx, where, c);
  await checkPage(page, where, c, 390);
  await page.screenshot({ path: `${OUT}/${id}-nojs-390.png`, fullPage: true });
  console.log('ok  ', where);
  await ctx.close();
}

// The home search works with scripts off: it goes to the search page with q and area.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(BASE + '/');
  const form = page.locator('form.hin-search--ww');
  if (!(await form.count())) problems.push('home nojs: no what and where search form');
  else {
    const area = await form.locator('select[name="area"] option').nth(1).getAttribute('value');
    if (!area || !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(area)) problems.push(`home nojs: area option value "${area}" is not an area id`);
    if (!(await form.locator('input[name="q"]').count())) problems.push('home nojs: no q field');
  }
  await ctx.close();
}

await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('shoot-place: OK');
