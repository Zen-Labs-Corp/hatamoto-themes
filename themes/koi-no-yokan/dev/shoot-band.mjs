// Dev only. Browser checks for the band pages of koi-no-yokan.
// Usage:
//   bash themes/koi-no-yokan/dev/band-seed.sh && DEV_SITE_SEED=build/band-seed.json scripts/dev-site.sh band themes/koi-no-yokan --serve &
//   node themes/koi-no-yokan/dev/shoot-band.mjs <base> build/shots/kn-band [<light-base>]
//   <base>        a site on the dark band seed (band-seed.sh)
//   <light-base>  a site on the light band seed (band-seed.sh --light); without it the light passes are skipped
// PNGs: <outdir>/<id>-<mode>-<width>.png (pages and fixtures).
// Pass 1  band pages at 1440 and 390: console errors, any request to another origin (player frames
//         stay unloaded), horizontal overflow at 390, text under AA (4.5, large text 3), h1 count not 1,
//         a keyboard Tab pass (every control of the band block shows a focus ring); light 390: the opened
//         mobile menu (details.kn-menu) is audited too.
// Pass 2  JavaScript off: More services and the first lyrics open with a click on the summary,
//         /tour links to #kn-shows-past, /links buttons are anchors, press downloads have "download".
// Pass 3  player and pre-save: salt-year has a closed details.kn-player with an iframe, low-tide has no
//         iframe and a plain link, glass-weather has .kn-rel__presave, salt-year has none.
// Pass 4  plugin fixtures (band-fixture.html) injected after the last .hm-section of /links (members,
//         payment, share) and /tour (event details and chips), light and dark, 1440 and 390: contrast,
//         overflow, and every .hm-ec-chip has text.
// Pass 5  tour window: /tour Upcoming starts at the nearest show (today+3) ascending and all >= today, Past starts at
//         today-2 descending and all < today, /links "Next show" is today+3 (dev data: 118 upcoming, quiet publishing).
// Exit 1 on any problem.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kn-band';
const LIGHT = process.argv[4] ? process.argv[4].replace(/\/$/, '') : '';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./band-fixture.html', import.meta.url), 'utf8');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
// SKIP_H1=1 (dev/check.sh): leave the h1 count out; the band seed's builder pages print no h1 on the pinned core.
const SKIP_H1 = process.env.SKIP_H1 === '1';
const problems = [];

// [id, path]. /links and /store may have no h1: the seed pages hold only plugin and link sections, and
// sections get no site data in the pinned core, so link_list cannot print the site name; the owner adds a heading.
const pages = [
  ['home', '/'], ['music', '/music'], ['salt-year', '/music/salt-year'], ['glass-weather', '/music/glass-weather'],
  ['low-tide', '/music/low-tide'], ['videos', '/videos'], ['harbour-lights', '/videos/harbour-lights'],
  ['tour', '/tour'], ['press', '/press'], ['links', '/links'], ['store', '/store'], ['about', '/about'],
];
const states = [
  ['members_signup', '/links'], ['members_signin_error', '/links'], ['members_signin_sent', '/links'], ['members_welcome', '/links'],
  ['members_account', '/links'], ['payment_button', '/links'], ['share_buttons', '/links'], ['event_details', '/tour'],
];

// Runs in the page: contrast of every text under scope, against the first opaque background above it.
function audit(scope) {
  const cv = document.createElement('canvas').getContext('2d');
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  // Text over a photo (the home hero) is checked against the scrim's weakest stop (black at 60%) over white.
  const photoEdge = (n) => n.matches('.kn-hero:not(.kn-hero--noimg)');
  function backdrop(el) {
    const layers = [];
    for (let n = el; n; n = n.parentElement) {
      if (photoEdge(n)) { layers.push([0, 0, 0, .6], [255, 255, 255, 1]); break; }
      const c = rgba(getComputedStyle(n).backgroundColor);
      if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; }
    }
    if (!layers.length || layers[layers.length - 1][3] < 1) layers.push(rgba(getComputedStyle(document.documentElement).backgroundColor).map((v, i) => (i === 3 ? 1 : v)));
    return layers.reduceRight((under, top) => over(top, under));
  }
  const low = [];
  const root = document.querySelector(scope) || document.body;
  for (const el of root.querySelectorAll('p, a, li, h1, h2, h3, label, button, .hm-btn, span, summary, dt, dd, input, time, strong, small, figcaption')) {
    const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
    if (!own) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || r.width < 2 || r.height < 2 || el.closest('.hm-skip, .hm-visually-hidden, [hidden], details:not([open]) > :not(summary)')) continue;
    const fg = rgba(cs.color);
    const back = backdrop(el);
    const a = lum(fg[3] < 1 ? over(fg, back) : fg), b = lum(back);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const px = parseFloat(cs.fontSize);
    const need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
    if (ratio < need) low.push(`${ratio.toFixed(2)}<${need} <${el.tagName.toLowerCase()} class="${el.className}"> "${el.textContent.trim().slice(0, 30)}"`);
  }
  return { bg: lum(backdrop(document.body)), low };
}

async function open(base, w, where, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: opts.scheme || 'dark', javaScriptEnabled: opts.js !== false });
  const page = await ctx.newPage();
  const origin = new URL(base).origin;
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  // Without JavaScript Chrome ignores loading="lazy", so a closed player frame still loads; that pass keeps the other checks.
  page.on('request', (r) => { if (opts.js === false) return; const u = r.url(); if (!u.startsWith('data:') && !u.startsWith('blob:') && new URL(u).origin !== origin) problems.push(`${where}: request to another origin: ${u}`); });
  page.on('response', (r) => { if (r.status() >= 400 && new URL(r.url()).origin === origin) problems.push(`${where}: ${r.status()} ${r.url()}`); });
  return { ctx, page };
}

const overflow = (page) => page.evaluate(() => document.documentElement.scrollWidth > 391);

// Tab through the page: every control inside the band block must show a focus ring.
async function tabPass(page, where) {
  const total = await page.evaluate(() => new Set([...document.querySelectorAll('main :is(a[href], button:not([disabled]), summary, input:not([type=hidden]):not([disabled]))')].filter((e) => e.getBoundingClientRect().width > 0).map((e, i) => i)).size);
  const seen = new Set();
  for (let i = 0; i < Math.min(total + 40, 120); i++) {
    await page.keyboard.press('Tab');
    const f = await page.evaluate(() => {
      const e = document.activeElement;
      if (!e || !e.closest('main')) return null;
      const cs = getComputedStyle(e);
      return { idx: [...document.querySelectorAll('main *')].indexOf(e), what: `${e.tagName.toLowerCase()}.${e.className}`, ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, shadow: cs.boxShadow !== 'none' };
    });
    if (f && !seen.has(f.idx)) { seen.add(f.idx); if (!f.ring && !f.shadow) problems.push(`${where}: no focus ring on ${f.what}`); }
  }
}

// Pass 1
for (const [mode, base] of [['dark', BASE], ...(LIGHT ? [['light', LIGHT]] : [])]) {
  for (const [id, path] of pages) {
    for (const w of [1440, 390]) {
      const where = `${id} ${mode} ${w}`;
      const { ctx, page } = await open(base, w, where, { scheme: mode });
      const resp = await page.goto(base + path, { waitUntil: 'networkidle' });
      if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}`);
      const h1 = await page.locator('h1').count();
      if (!SKIP_H1 && h1 !== 1 && !(['links', 'store'].includes(id) && h1 === 0)) problems.push(`${where}: ${h1} h1`);
      const r = await page.evaluate(audit, 'body');
      if ((mode === 'dark') !== (r.bg < .1)) problems.push(`${where}: page background is not ${mode}`);
      for (const l of r.low) problems.push(`${where}: contrast ${l}`);
      if (w === 390 && (await overflow(page))) problems.push(`${where}: horizontal overflow`);
      if (w === 1440 && mode === 'dark') await tabPass(page, where);
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      if (mode === 'light' && w === 390 && id === 'tour') {
        await page.locator('details.kn-menu > summary').click();
        const m = await page.evaluate(audit, '.kn-menu__panel');
        for (const l of m.low) problems.push(`${where}: menu contrast ${l}`);
      }
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}

// Pass 2: JavaScript off
{
  const where = 'no-js';
  const { ctx, page } = await open(BASE, 1440, where, { js: false });
  await page.goto(BASE + '/music/salt-year', { waitUntil: 'networkidle' });
  const more = page.locator('.kn-listen__more > summary').first();
  if (!(await more.count())) problems.push(`${where}: salt-year has no More services`);
  else { await more.click(); if (!(await page.locator('.kn-listen__more .kn-listen__btn').first().isVisible())) problems.push(`${where}: More services stays hidden`); }
  const lyr = page.locator('.kn-track__more > summary').first();
  if (!(await lyr.count())) problems.push(`${where}: salt-year has no lyrics details`);
  else { await lyr.click(); if (!(await page.locator('.kn-track__more .kn-track__lyrics, .kn-track__more .kn-track__credits').first().isVisible())) problems.push(`${where}: lyrics stay hidden`); }
  await page.goto(BASE + '/tour', { waitUntil: 'networkidle' });
  if (!(await page.locator('a[href="#kn-shows-past"]').count())) problems.push(`${where}: /tour has no link to #kn-shows-past`);
  await page.goto(BASE + '/links', { waitUntil: 'networkidle' });
  if (!(await page.locator('.kn-btnrow a.hm-btn').count()) || (await page.locator('.kn-btnrow button').count())) problems.push(`${where}: /links buttons are not plain anchors`);
  await page.goto(BASE + '/press', { waitUntil: 'networkidle' });
  const dl = await page.locator('.kn-press__photos a.hm-btn').count();
  if (!dl || (await page.locator('.kn-press__photos a.hm-btn[download][href]').count()) !== dl) problems.push(`${where}: press downloads are not all plain links with download`);
  console.log('ok  ', where);
  await ctx.close();
}

// Pass 3: players and pre-save
{
  const where = 'players';
  const { ctx, page } = await open(BASE, 1440, where);
  await page.goto(BASE + '/music/salt-year', { waitUntil: 'networkidle' });
  if ((await page.locator('details.kn-player iframe').count()) !== 1) problems.push(`${where}: salt-year needs one details.kn-player iframe`);
  if (await page.locator('details.kn-player[open]').count()) problems.push(`${where}: salt-year player is open`);
  if (await page.locator('.kn-rel__presave').count()) problems.push(`${where}: salt-year shows a pre-save`);
  await page.goto(BASE + '/music/low-tide', { waitUntil: 'networkidle' });
  if (await page.locator('iframe').count()) problems.push(`${where}: low-tide has an iframe`);
  if (!(await page.locator('.kn-player__link a').count())) problems.push(`${where}: low-tide has no player link`);
  await page.goto(BASE + '/music/glass-weather', { waitUntil: 'networkidle' });
  if (!(await page.locator('.kn-rel__presave').count())) problems.push(`${where}: glass-weather has no pre-save`);
  console.log('ok  ', where);
  await ctx.close();
}

// Pass 4: plugin fixtures
for (const [mode, base] of [['dark', BASE], ...(LIGHT ? [['light', LIGHT]] : [])]) {
  for (const [id, path] of states) {
    for (const w of [1440, 390]) {
      const where = `${id} ${mode} ${w}`;
      const { ctx, page } = await open(base, w, where, { scheme: mode });
      await page.goto(base + path, { waitUntil: 'networkidle' });
      await page.evaluate(([html, id]) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        document.head.insertAdjacentHTML('beforeend', doc.getElementById('plugin-css').innerHTML); // after the bundle, like the engine
        const last = [...document.querySelectorAll('main .hm-section')].pop();
        last.insertAdjacentHTML('afterend', `<div id="kn-fixture">${doc.getElementById(id).innerHTML}</div>`);
      }, [fixture, id]);
      const r = await page.evaluate(audit, '#kn-fixture');
      for (const l of r.low) problems.push(`${where}: contrast ${l}`);
      if (w === 390 && (await overflow(page))) problems.push(`${where}: horizontal overflow`);
      const empty = await page.evaluate(() => [...document.querySelectorAll('#kn-fixture .hm-ec-chip')].filter((c) => !c.textContent.trim()).length);
      if (empty) problems.push(`${where}: ${empty} empty .hm-ec-chip`);
      await page.locator('#kn-fixture').scrollIntoViewIfNeeded();
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
// Pass 5: tour window
{
  const day = (n) => new Date(Date.now() + n * 864e5).toISOString().slice(0, 10);
  const today = day(0);
  const { ctx, page } = await open(BASE, 1440, 'tour-window');
  await page.goto(`${BASE}/tour`, { waitUntil: 'load' });
  const dates = (sel) => page.$$eval(sel, (els) => els.map((e) => (e.getAttribute('datetime') || '').slice(0, 10)));
  const up = await dates('#kn-shows-upcoming .kn-show time[datetime]');
  const past = await dates('#kn-shows-past .kn-show time[datetime]');
  if (up[0] !== day(3)) problems.push(`tour-window: first upcoming ${up[0]}, want ${day(3)}`);
  if (up.some((d, i) => d < today || (i && d < up[i - 1]))) problems.push(`tour-window: upcoming not ascending from ${today}: ${up.join(' ')}`);
  if (past[0] !== day(-2)) problems.push(`tour-window: first past ${past[0]}, want ${day(-2)}`);
  if (past.some((d, i) => d >= today || (i && d > past[i - 1]))) problems.push(`tour-window: past not descending before ${today}: ${past.join(' ')}`);
  await page.goto(`${BASE}/links`, { waitUntil: 'load' });
  const next = await dates('.kn-links__next .kn-show time[datetime]');
  if (next[0] !== day(3)) problems.push(`tour-window: /links next show ${next[0]}, want ${day(3)}`);
  console.log('ok  ', 'tour-window');
  await ctx.close();
}
await browser.close();
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
