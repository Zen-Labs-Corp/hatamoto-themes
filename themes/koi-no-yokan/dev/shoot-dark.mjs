// Dev only. Colour-mode check of every page of the photo seed, with contrast maths.
// Usage: node themes/koi-no-yokan/dev/shoot-dark.mjs <base> <outdir> [<dark-base>]
//   <base>       a site on the photo seed with the default colour mode (light)
//   <dark-base>  a site on the same seed with color_mode "dark" (see README.md);
//                without it the no-JavaScript and visitor-switch passes are skipped
// Passes at 1440 and 390 wide, PNGs <outdir>/<name>-<mode>-<width>.png:
//   dark-js     JavaScript on, the visitor's stored choice is dark      (<base>)
//   dark-nojs   JavaScript off, the owner's mode is dark                (<dark-base>)
//   light       defaults                                                (<base>)
//   switch      owner dark, JavaScript on, the visitor toggles to light (<dark-base>, home only)
// Fails on a wrong status, a page that is not dark (or not light in "switch"),
// horizontal overflow at 390, or text under AA contrast (4.5, large text 3).
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/koi-no-yokan-dark';
const DARK_BASE = process.argv[4] ? process.argv[4].replace(/\/$/, '') : '';
mkdirSync(OUT, { recursive: true });
const shots = JSON.parse(readFileSync(new URL('../../../site-types/photo/seed.json', import.meta.url), 'utf8')).shots;
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

// Runs in the page: returns {bg: luminance of the page background, low: [contrast failures]}.
function audit() {
  const cv = document.createElement('canvas').getContext('2d');
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  // Effective background: stack the translucent fills up to the first opaque one.
  // Text over a photo (hero, tiles with an image) is checked against the scrim's weakest stop in the text zone
  // (black at 60%) over white, the worst case; the stops are in koi-no-yokan-parts.css.
  // The scrim is the backdrop of text that sits on a photo: the hero, and absolute captions of tiles with an image.
  const photoEdge = (n) => {
    if (n.matches('.kn-hero:not(.kn-hero--noimg)')) return true;
    return n.matches('.hm-entry-list__title, .kn-grid__cap') && getComputedStyle(n).position === 'absolute' && !!n.closest('li')?.querySelector('img');
  };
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
  const bg = lum(backdrop(document.body));
  const low = [];
  const sel = 'p, a, li, h1, h2, h3, label, button, .hm-btn, span, summary, dt, dd, th, td, input, textarea';
  for (const el of document.querySelectorAll(sel)) {
    const own = [...el.childNodes].some((c) => c.nodeType === 3 && c.textContent.trim());
    if (!own) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.visibility === 'hidden' || cs.display === 'none' || +cs.opacity === 0 || r.width < 2 || r.height < 2 || r.right <= 0 || r.bottom <= 0 || el.closest('.hm-skip, [hidden]')) continue;
    const fg = rgba(cs.color);
    const back = backdrop(el);
    const f = fg[3] < 1 ? over(fg, back) : fg;
    const a = lum(f), b = lum(back);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const px = parseFloat(cs.fontSize), bold = +cs.fontWeight >= 700;
    const need = px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
    if (ratio < need) low.push(`${ratio.toFixed(2)}<${need} <${el.tagName.toLowerCase()} class="${el.className}"> "${el.textContent.trim().slice(0, 30)}"`);
  }
  return { bg, low };
}

async function run(mode, base, w, shot, opts = {}) {
  const where = `${shot.name} ${mode} ${w}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: 'light', javaScriptEnabled: opts.js !== false });
  if (opts.stored) await ctx.addInitScript((v) => localStorage.setItem('hm-theme', v), opts.stored);
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
  const resp = await page.goto(base + shot.path, { waitUntil: 'networkidle' });
  const want = shot.status || 200;
  if (!resp || resp.status() !== want) problems.push(`${where}: status ${resp && resp.status()}, want ${want}`);
  if (opts.toggle) { await page.click('.kn-mode'); await page.waitForTimeout(150); }
  const r = await page.evaluate(audit);
  const dark = r.bg < .1;
  if (opts.expect === 'dark' && !dark) problems.push(`${where}: page background is not dark`);
  if (opts.expect === 'light' && dark) problems.push(`${where}: page background is not light`);
  for (const l of r.low) problems.push(`${where}: contrast ${l}`);
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  await page.screenshot({ path: `${OUT}/${shot.name}-${mode}-${w}.png`, fullPage: true });
  console.log('ok  ', where);
  await ctx.close();
}

for (const shot of shots) {
  for (const w of [1440, 390]) {
    await run('dark-js', BASE, w, shot, { stored: 'dark', expect: 'dark' });
    await run('light', BASE, w, shot, { expect: 'light' });
    if (DARK_BASE) await run('dark-nojs', DARK_BASE, w, shot, { js: false, expect: 'dark' });
  }
}
if (DARK_BASE) for (const w of [1440, 390]) await run('switch', DARK_BASE, w, { name: 'home', path: '/' }, { toggle: true, expect: 'light' });
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
