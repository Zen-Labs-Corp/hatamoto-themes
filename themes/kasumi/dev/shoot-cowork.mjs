// Dev only. Shoots the cowork pages and the class-booking cowork markup (dev/class-booking-fixture.html)
// injected into seed pages, light and dark at 1440 and 390 wide: <outdir>/<name>-<width>-<light|dark>.png,
// plus <outdir>/RESULTS.md (the measured contrast pairs).
// Usage: node themes/kasumi/dev/cowork-seed.mjs && DEV_SITE_SEED=build/kasumi-cowork-seed.json scripts/dev-site.sh cowork themes/kasumi --serve
//        node themes/kasumi/dev/shoot-cowork.mjs <base> build/kasumi-cowork-seed.json <outdir>
// Fails on a console or page error, a wrong status, horizontal overflow at 390, a page without exactly one h1,
// the phone book bar missing on home / space / location or showing elsewhere (or covering the last content),
// a state class (.is-full, .is-shut, ...) without words, an injected section whose first control draws no focus ring,
// a date strip that is not 7 columns at 1440 and 1 at 390, a room row that is not a grid at 1440, a hidden equipment chip, an empty named region, an empty facts list, a space page without its location, a photo-less location card in two columns, a .cb-notice styled outside the day pass, an empty equipment or photo block, a location facts list outside a container, the preset
// not reaching the page, a text pair under 4.5:1 or a focus ring under 3:1, also on a ticked day cell (light mode),
// or, in dark mode with the studio preset, a ticked day cell, the Book this room link or a hovered slot that blends
// into the page (under 3:1) or has text under 4.5:1.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync, writeFileSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const seed = JSON.parse(readFileSync(process.argv[3] || 'build/kasumi-cowork-seed.json', 'utf8'));
const OUT = process.argv[4] || 'build/shots/kasumi-cowork-fixture';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./class-booking-fixture.html', import.meta.url), 'utf8');
const space = seed.entries.space[0].slug;
const location = seed.entries.location[0].slug;
const BODY = '.km-plugin-page :is(.hm-page-body, .hm-section--content)';
// id: [path, template id, host selector, insert mode ('outer' replaces the host, 'inner' replaces its content,
// 'prepend-all' puts the template first in every host); no template: a plain page]. bar: the phone bar is expected.
const hosts = {
  home: { at: ['/'], bar: true },
  'day-pass': { at: ['/day-pass', 'day-pass', BODY, 'outer'] },
  'day-pass-empty': { at: ['/day-pass', 'day-pass-empty', BODY, 'outer'] },
  'meeting-rooms': { at: ['/meeting-rooms', 'rooms', BODY, 'outer'] },
  'rooms-one': { at: ['/meeting-rooms', 'rooms-one', BODY, 'outer'] },
  space: { at: [`/spaces/${space}`, 'room-booking', '.km-space__book', 'inner'], bar: true },
  'space-bare': { at: ['/spaces/booth-1'], bar: true }, // equipment: [] (a seed space with no list)
  'space-slug': { at: ['/spaces/desk-area'], bar: true }, // its location is named by slug, not id
  spaces: { at: ['/spaces', 'room-booking', '.km-space-card__buy', 'prepend-all'] },
  pricing: { at: ['/pricing', 'pricing', BODY, 'outer'] },
  account: { at: ['/account', 'account', BODY, 'outer'] },
  location: { at: [`/locations/${location}`], bar: true },
  'location-bare': { at: ['/locations/westside'], bar: true }, // an address and no facts
  'private-offices': { at: ['/private-offices'] },
};

// runs in the page: the contrast of the pairs the preset reaches, resolved through a canvas so oklch() works
function measure(mode) {
  const cv = document.createElement('canvas').getContext('2d', { willReadFrequently: true });
  const rgba = (css) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = css; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2]]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const probe = document.createElement('i');
  document.body.append(probe);
  const tok = (name) => { probe.style.color = `var(${name})`; return rgba(getComputedStyle(probe).color); };
  const pairs = [
    ['text / paper', '--hm-text', '--hm-bg'], ['muted / paper', '--km-muted', '--hm-bg'], ['muted / surface', '--km-muted', '--km-surface'],
    ['on-primary / primary', '--km-on-primary', '--hm-primary'], ['on-secondary / secondary', '--km-on-secondary', '--km-secondary'],
    ['accent-ink / paper', '--km-accent-ink', '--hm-bg'], ['primary-ink / paper', '--km-primary-ink', '--hm-bg'],
  ].map(([name, a, b]) => ({ name, need: 4.5, ratio: ratio(tok(a), tok(b)) }));
  probe.remove();
  const rows = [...pairs];
  const el = document.querySelector('main a[href], main button');
  if (el) {
    el.focus();
    const s = getComputedStyle(el);
    let bg = [255, 255, 255];
    for (let e = el.parentElement; e; e = e.parentElement) { const c = getComputedStyle(e).backgroundColor; if (!/rgba\(.*, 0\)|transparent/.test(c)) { bg = rgba(c); break; } }
    rows.push({ name: 'focus ring / surroundings', need: 3, ratio: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 ? ratio(rgba(s.outlineColor), bg) : 0 });
  }
  // a ticked day cell: its focus ring must show against the cell's own fill
  const cell = document.querySelector('.cb-dayx:has(input:checked)');
  if (cell) {
    cell.querySelector('input').focus();
    const s = getComputedStyle(cell);
    rows.push({ name: 'focus ring / ticked day cell', need: 3, ratio: s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2 ? ratio(rgba(s.outlineColor), rgba(s.backgroundColor)) : 0 });
  }
  // the room booking link and a hovered free slot: label against fill, fill against the page
  const paper = rgba(getComputedStyle(document.body).backgroundColor);
  for (const [name, el] of [['Book this room', document.querySelector('.cb-room-book a')], ['hovered slot', document.querySelector('.cb-slot.is-free:hover')]]) {
    if (!el) continue;
    const s = getComputedStyle(el);
    rows.push({ name: `${name} text / fill`, need: 4.5, ratio: ratio(rgba(s.color), rgba(s.backgroundColor)) });
    rows.push({ name: `${name} fill / paper`, need: 3, ratio: ratio(rgba(s.backgroundColor), paper) });
  }
  const cellFill = cell && rgba(getComputedStyle(cell).backgroundColor);
  if (cellFill) rows.push({ name: 'ticked day cell / paper', need: 3, ratio: ratio(cellFill, paper) });
  // dark mode runs on the studio preset (the plugin pages keep the default colours): only the pairs that changed
  return { rows: mode === 'light' ? rows : rows.filter((r) => /ticked|Book this|hovered/.test(r.name)), preset: document.documentElement.dataset.kmPreset || '' };
}

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const md = ['# Kasumi cowork: measured contrast (light mode)', '', 'Text needs 4.5:1, focus rings 3:1; computed in the page with the seed colours applied.', '', '| page | width | pair | ratio | need | |', '|---|---|---|---|---|---|'];

// dark-studio: dark mode with the default studio preset and none of the seed's colours (the default primary is
// the dark page colour, which is where the primary-filled controls vanished)
const STUDIO_DARK = ['day-pass', 'meeting-rooms', 'space'];
for (const mode of ['light', 'dark', 'dark-studio']) {
  for (const w of mode === 'dark-studio' ? [1440] : [1440, 390]) {
    for (const [id, { at: [path, tid, sel, insert], bar }] of Object.entries(hosts)) {
      if (mode === 'dark-studio' && !STUDIO_DARK.includes(id)) continue;
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode === 'light' ? 'light' : 'dark' });
      if (mode !== 'light') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      const resp = await page.goto(BASE + path, { waitUntil: 'networkidle' });
      if (!resp || resp.status() !== 200) problems.push(`${where}: status ${resp && resp.status()}`);
      if (mode === 'dark-studio') await page.evaluate(() => {
        document.querySelectorAll('style').forEach((e) => { if (/^\s*:root\s*\{\s*--hm-primary/.test(e.textContent)) e.remove(); });
        document.documentElement.dataset.kmPreset = 'studio';
      });
      if (tid) {
        const done = await page.evaluate(([html, tid, host, insert]) => {
          const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
          const els = [...document.querySelectorAll(host)];
          if (!t || !els.length) return false;
          for (const el of insert === 'prepend-all' ? els : els.slice(0, 1)) {
            if (insert === 'prepend-all') el.insertAdjacentHTML('afterbegin', t.innerHTML);
            else if (insert === 'outer') el.outerHTML = t.innerHTML;
            else el.innerHTML = t.innerHTML;
          }
          return true;
        }, [fixture, tid, sel, insert]);
        if (!done) problems.push(`${where}: template ${tid} or host ${sel} not found`);
      }
      await page.evaluate(() => document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; }));
      await page.waitForLoadState('networkidle');
      const h1 = await page.evaluate(() => document.querySelectorAll('h1').length);
      if (h1 !== 1) problems.push(`${where}: ${h1} h1`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      const want = mode === 'dark-studio' ? 'studio' : 'bright';
      if (!(await page.evaluate((w) => document.documentElement.dataset.kmPreset === w, want))) problems.push(`${where}: data-km-preset is not "${want}"`);

      if (w === 390) {
        const b = await page.evaluate(() => {
          const el = document.querySelector('.km-bar');
          const visible = !!el && getComputedStyle(el).display !== 'none';
          return { visible, links: el ? [...el.querySelectorAll('a')].map((a) => a.textContent.trim()) : [], height: visible ? el.getBoundingClientRect().height : 0, pad: parseFloat(getComputedStyle(document.body).paddingBottom) };
        });
        if (!!bar !== b.visible) problems.push(`${where}: phone bar ${b.visible ? 'shown' : 'missing'}, expected ${bar ? 'shown' : 'absent'}`);
        if (bar && b.links.join('|') !== 'Day pass|Book a room') problems.push(`${where}: bar links ${b.links}`);
        if (bar && b.pad < b.height) problems.push(`${where}: bar ${b.height}px covers the page end (body padding ${b.pad}px)`);
      }
      const states = await page.evaluate(() => [...document.querySelectorAll('.cb :is(.is-full, .is-shut, .is-booked, .is-past, .is-free, .is-picked)')].filter((e) => !e.textContent.trim()).length);
      if (states) problems.push(`${where}: ${states} state element(s) without words`);
      const chips = await page.evaluate(() => [...document.querySelectorAll('.km-chips li')].filter((e) => getComputedStyle(e).display === 'none').length);
      if (chips) problems.push(`${where}: ${chips} equipment chip(s) hidden`);
      const loose = await page.evaluate(() => [...document.querySelectorAll('.km-loc__facts')].filter((e) => !e.closest('.km-wrap, .hm-container') && e.getBoundingClientRect().left < 8).length);
      if (loose) problems.push(`${where}: ${loose} location facts list(s) outside a container`);
      const empty = await page.evaluate(() => [...document.querySelectorAll('.km-space__photos, .km-chips')].filter((e) => !e.children.length).length + [...document.querySelectorAll('h2.km-cap')].filter((h) => h.nextElementSibling?.matches('.km-chips') && !h.nextElementSibling.children.length).length);
      if (empty) problems.push(`${where}: ${empty} empty equipment or photo block(s)`);
      if (tid) {
        await page.keyboard.press('Tab'); // so focus() below draws the :focus-visible ring
        const ring = await page.evaluate(() => {
          const el = [...document.querySelectorAll('.cb a[href], .cb input:not([type=hidden]):not(:disabled), .cb button, .cb select')].find((e) => e.getClientRects().length && getComputedStyle(e).visibility !== 'hidden');
          if (!el) return undefined;
          el.focus();
          const s = getComputedStyle(el);
          return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
        });
        if (ring === false) problems.push(`${where}: no focus ring`);
      }
      if (/^space/.test(id) && id !== 'spaces') {
        const loc = await page.evaluate(() => document.querySelectorAll('.km-space__loc').length);
        if (!loc) problems.push(`${where}: the space's location is missing`);
      }
      const bareDl = await page.evaluate(() => [...document.querySelectorAll('dl.km-spec')].filter((d) => !d.children.length).length);
      if (bareDl) problems.push(`${where}: ${bareDl} empty facts list(s)`);
      const named = await page.evaluate(() => [...document.querySelectorAll('section[aria-label]')].filter((e) => !e.textContent.trim() && !e.querySelector('img, input, a')).length);
      if (named) problems.push(`${where}: ${named} empty named region(s)`);
      if (await page.evaluate(() => /\b1 people\b/.test(document.body.innerText))) problems.push(`${where}: "1 people"`);
      if (id === 'home') { // the studio booking sheet prints .cb-notice too: only the day pass styles it
        const band = await page.evaluate(() => { const p = document.createElement('p'); p.className = 'cb-notice'; document.querySelector('main').append(p); const c = getComputedStyle(p).backgroundColor; p.remove(); return c; });
        if (!/rgba\(.*, 0\)|transparent/.test(band)) problems.push(`${where}: .cb-notice outside the day pass has a background (${band})`);
      }
      if (id === 'home' && w === 1440) { // a location with no photo: its text takes the whole row
        const cols = await page.evaluate(() => { const g = document.querySelector('.km-loc-card__grid'); if (!g) return 0; g.querySelectorAll('.km-frame').forEach((f) => f.remove()); return getComputedStyle(g).gridTemplateColumns.split(' ').length; });
        if (cols !== 1) problems.push(`${where}: location card without a photo has ${cols} column(s)`);
      }
      if (id === 'day-pass') {
        const cols = await page.evaluate(() => getComputedStyle(document.querySelector('.cb-days ul')).gridTemplateColumns.split(' ').length);
        if (cols !== (w === 1440 ? 7 : 1)) problems.push(`${where}: date strip has ${cols} columns`);
      }
      if (id === 'meeting-rooms' && w === 1440) {
        const d = await page.evaluate(() => getComputedStyle(document.querySelector('.cb-room-row')).display);
        if (d !== 'grid') problems.push(`${where}: room row is display:${d}`);
      }
      if ((mode === 'light' && ['home', 'day-pass', 'meeting-rooms', 'account'].includes(id)) || mode === 'dark-studio') {
        await page.keyboard.press('Tab');
        if (mode === 'dark-studio' && id === 'meeting-rooms') await page.hover('.cb-slot.is-free');
        const r = await page.evaluate(measure, mode);
        if (r.preset !== want) problems.push(`${where}: preset ${r.preset}`);
        for (const x of r.rows) {
          const ok = x.ratio >= x.need;
          if (!ok) problems.push(`${where}: ${x.name} ${x.ratio.toFixed(2)} < ${x.need}`);
          if (mode === 'light' && (id === 'home' || id === 'day-pass')) md.push(`| ${id} | ${w} | ${x.name} | ${x.ratio.toFixed(2)} | ${x.need} | ${ok ? 'ok' : 'FAIL'} |`);
        }
      }
      await page.screenshot({ path: `${OUT}/${id}-${w}-${mode}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
writeFileSync(`${OUT}/RESULTS.md`, md.join('\n') + '\n');
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log(`shoot-cowork: OK (shots and RESULTS.md in ${OUT})`);
