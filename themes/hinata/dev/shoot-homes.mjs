// Dev only. Shoots the homes search (dev/homes-fixture.html, the listings plugin markup with homes
// content) inside seed pages of the plain realty dev site, light and dark, at 1440 and 390 wide, plus
// scripts off at 390.
// Usage: node themes/hinata/dev/shoot-homes.mjs <base> <outdir> [--only=<regex on the shot id>]
// Run the site first: scripts/dev-site.sh realty themes/hinata --serve
// The fixture goes into the page HTML on the way to the browser, so it also shows with scripts off.
// Fails on console errors, a wrong status, horizontal overflow, a missing or repeated h1, a filter or
// search control under 44 px high, and a page with data-hin-places, -cars or -jobs on <html>.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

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
