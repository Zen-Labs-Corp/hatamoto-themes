// Dev only. Shoots the homes search (dev/homes-fixture.html, the listings plugin markup with homes
// content) inside seed pages of the plain realty dev site, light and dark, at 1440 and 390 wide, plus
// scripts off at 390.
// Usage: node themes/hinata/dev/shoot-homes.mjs <base> <outdir> [--only=<regex on the shot id>]
//        node themes/hinata/dev/shoot-homes.mjs <base> <outdir> --enquiry
// Run the site first: scripts/dev-site.sh realty themes/hinata --serve
// The fixture goes into the page HTML on the way to the browser, so it also shows with scripts off.
// Fails on console errors, a wrong status, horizontal overflow, a missing or repeated h1, a filter or
// search control under 44 px high, and a page with data-hin-places, -cars or -jobs on <html>.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, existsSync, readdirSync, statSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const only = (process.argv.find((a) => a.startsWith('--only=')) || '').slice(7);
const want = (id) => !only || new RegExp(only).test(id);
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/hinata-homes';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./homes-fixture.html', import.meta.url), 'utf8');
const template = (id) => {
  const m = fixture.match(new RegExp(`<template id="${id}">([\\s\\S]*?)</template>`));
  if (!m) throw new Error(`fixture has no template ${id}`);
  return m[1];
};
const enquiry = process.argv.includes('--enquiry');
const problems = [];

// Search pages: the /fees page head (hero with the h1) retitled, the rest of main replaced by the fixture.
// The home: the fixture appended to main.
const cases = {
  'sale-grid': { path: '/fees', tid: 'sale-grid', title: 'Homes for sale' },
  'sale-grid-alert': { path: '/fees', tid: 'sale-grid', title: 'Homes for sale', alertOpen: true },
  'sale-list': { path: '/fees', tid: 'sale-list', title: 'Homes for sale' },
  'rent-grid': { path: '/fees', tid: 'rent-grid', title: 'Homes to rent' },
  none: { path: '/fees', tid: 'none', title: 'Homes for sale' },
  'home-featured': { path: '/', tid: 'home-featured' },
};

async function seedPhoto() {
  for (const p of ['/', '/fees']) {
    const m = (await (await fetch(BASE + p)).text()).match(/src="(\/media\/[^"]+)"/);
    if (m) return m[1];
  }
  return '/theme/assets/screenshot.png';
}
const PHOTO = await seedPhoto();

function build(html, c) {
  let block = template(c.tid).split('/theme/assets/screenshot.png').join(PHOTO);
  if (c.alertOpen) block = block.replace('<details class="lst-alert">', '<details class="lst-alert" open>');
  const end = html.indexOf('</main>');
  if (end < 0) throw new Error(`${c.path}: no </main>`);
  if (!c.title) return html.slice(0, end) + block + html.slice(end);
  const start = html.indexOf('<section id="fees"');
  if (start < 0) throw new Error(`${c.path}: no content section to replace`);
  return (html.slice(0, start) + block + html.slice(end)).replace(/(<h1[^>]*>)[^<]*(<\/h1>)/, `$1${c.title}$2`);
}

// ---- enquiry form -----------------------------------------------------------------------------
// --enquiry: the property page shows "Request a viewing" and the form when the site has the kit's
// listing-enquiry form. The dev seed has no forms, so the form is inserted into the dev database
// (set DATABASE_URL to use another one). Needs core v1.5.9 or later, which fills .Forms on entity pages.

function psqlBin() {
  const which = spawnSync('sh', ['-c', 'command -v psql'], { encoding: 'utf8' }).stdout.trim();
  if (which) return which;
  const dirs = existsSync('/usr/lib/postgresql') ? readdirSync('/usr/lib/postgresql').sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : [];
  if (!dirs.length) throw new Error('no psql (add it to PATH)');
  return `/usr/lib/postgresql/${dirs[dirs.length - 1]}/bin/psql`;
}

function connection() {
  if (process.env.DATABASE_URL) return [process.env.DATABASE_URL];
  const port = new URL(BASE).port;
  const sites = readdirSync('/tmp').filter((d) => d.startsWith('hm-theme-site.')).map((d) => `/tmp/${d}`)
    .filter((d) => existsSync(`${d}/pg/postmaster.pid`))
    .sort((a, b) => statSync(`${b}/pg/postmaster.pid`).mtimeMs - statSync(`${a}/pg/postmaster.pid`).mtimeMs);
  const own = sites.find((d) => existsSync(`${d}/server.log`) && readFileSync(`${d}/server.log`, 'utf8').includes(`addr=127.0.0.1:${port}`));
  const dir = own || sites[0];
  if (!dir) throw new Error('no running dev site under /tmp/hm-theme-site.* (set DATABASE_URL)');
  const lines = readFileSync(`${dir}/pg/postmaster.pid`, 'utf8').split('\n');
  return ['-h', lines[4], '-p', lines[3], '-U', 'hatamoto', 'site'];
}

function sql(q) {
  const r = spawnSync(psqlBin(), [...connection(), '-qtAX', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql: ${r.stderr.trim()}`);
  return r.stdout.trim();
}

const enquiryFields = [
  { id: 'name', type: 'text', label: 'Name', name: 'name', required: true, position: 0 },
  { id: 'email', type: 'email', label: 'Email', name: 'email', required: true, position: 1 },
  { id: 'phone', type: 'phone', label: 'Phone', name: 'phone', required: false, position: 2 },
  { id: 'message', type: 'textarea', label: 'Message', name: 'message', required: false, position: 3 },
  { id: 'kind', type: 'select', label: 'I would like to', name: 'kind', required: true, position: 4,
    options: [{ label: 'Arrange a viewing', value: 'viewing' }, { label: 'More information', value: 'info' }, { label: 'Make an offer', value: 'offer' }] },
  { id: 'preferred_times', type: 'text', label: 'Preferred times', name: 'preferred_times', required: false, position: 5 },
];

async function checkEnquiry() {
  if (sql(`select count(*) from hatamoto_forms where slug = 'listing-enquiry'`) === '0') {
    const fields = JSON.stringify(enquiryFields).replace(/'/g, "''");
    sql(`insert into hatamoto_forms (name, slug, fields, settings) values ('Property enquiry', 'listing-enquiry', '${fields}'::jsonb, '{"store_submissions": true, "success_message": "Thank you. We will be in touch shortly."}'::jsonb)`);
  }
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  for (const w of [1440, 390]) {
    const where = `enquiry ${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
    // ?v=1 is a new query string: it skips the page cache, so the form just inserted shows.
    const resp = await page.goto(`${BASE}/property/harbour-view-terrace?v=1`, { waitUntil: 'networkidle' });
    if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}, want 200`);
    if ((await page.locator('.hin-enquiry__acts a[href="#hin-enquiry-form"]:has-text("Request a viewing")').count()) !== 1) problems.push(`${where}: no "Request a viewing" link`);
    if ((await page.locator('#hin-enquiry-form form').count()) < 1) problems.push(`${where}: no <form> inside #hin-enquiry-form`);
    if ((await page.locator('#hin-enquiry-form form [name="email"]').count()) < 1) problems.push(`${where}: the form has no email field`);
    if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
    await page.locator('#hin-enquiry-form').scrollIntoViewIfNeeded();
    await page.screenshot({ path: `${OUT}/enquiry-${w}.png`, fullPage: true });
    console.log('ok  ', where);
    await ctx.close();
  }
  await browser.close();
  if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
  console.log('shoot-homes enquiry: OK');
}

if (enquiry) { await checkEnquiry(); process.exit(0); }

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function open(ctx, where, c) {
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  await page.route(BASE + c.path, async (route) => {
    const res = await route.fetch();
    await route.fulfill({ response: res, body: build(await res.text(), c) });
  });
  const resp = await page.goto(BASE + c.path, { waitUntil: 'networkidle' });
  if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}, want 200`);
  return page;
}

async function checkPage(page, where, w) {
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  const flags = await page.evaluate(() => ['data-hin-places', 'data-hin-cars', 'data-hin-jobs'].filter((a) => document.documentElement.hasAttribute(a)));
  if (flags.length) problems.push(`${where}: <html> has ${flags.join(', ')}`);
  const h1 = await page.locator('h1').count();
  if (h1 !== 1) problems.push(`${where}: ${h1} h1 elements`);
  const small = await page.evaluate(() => [...document.querySelectorAll('.lst-form :is(select, input:not([type="hidden"], [type="checkbox"]), button), .lst-form label:has(input[type="checkbox"])')]
    .filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height < 44; })
    .map((e) => e.name || e.className || e.tagName));
  if (small.length) problems.push(`${where}: controls under 44px high: ${small.join(', ')}`);
}

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const [id, c] of Object.entries(cases)) {
      if (!want(id)) continue;
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await open(ctx, where, c);
      if (mode === 'dark' && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') problems.push(`${where}: not dark`);
      await checkPage(page, where, w);
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}

// Scripts off, 390 wide: the search still shows and answers.
for (const [id, c] of Object.entries(cases)) {
  if (!want(id)) continue;
  const where = `${id} nojs 390`;
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await open(ctx, where, c);
  await checkPage(page, where, 390);
  await page.screenshot({ path: `${OUT}/${id}-nojs-390.png`, fullPage: true });
  console.log('ok  ', where);
  await ctx.close();
}

await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('shoot-homes: OK');
