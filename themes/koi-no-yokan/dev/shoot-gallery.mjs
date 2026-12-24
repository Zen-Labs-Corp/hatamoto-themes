// Dev only. Shoots every state of the client-gallery fixture (dev/gallery-fixture.html)
// inside the /galleries page of the photo seed.
// Usage: node themes/koi-no-yokan/dev/shoot-gallery.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh photo themes/koi-no-yokan --serve
// Site mode light and dark, 1440 and 390 wide, PNGs <outdir>/<id>-<mode>-<width>.png.
// Fails when the gallery background is not dark, text is under AA contrast (4.5, large 3),
// the page overflows sideways at 390, a keyboard Tab pass does not reach every control in
// the gallery or lands on one with no focus outline, or an error, status or closed notice is hidden.
// The "mixed" state puts a hero, a find form and a text section side by side: the hero h1 and the
// text outside the gallery must keep AA contrast in light and dark site mode.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/koi-no-yokan-gallery';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./gallery-fixture.html', import.meta.url), 'utf8');
const ids = ['door', 'find', 'grid', 'grid-download', 'photo', 'picks', 'picks-send', 'grid-closed', 'mixed'];
const notices = { door: '.cg-error', find: '.cg-status', 'grid-download': '.cg-error', picks: '.cg-status', 'picks-send': '.cg-status', 'grid-closed': '.cg-closed' };
const work = await (await fetch(BASE + '/work')).text();
const photo = (work.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

// Runs in the page: contrast of every text in the gallery, against the first opaque background above it.
function audit() {
  const cv = document.createElement('canvas').getContext('2d');
  const rgba = (c) => { cv.clearRect(0, 0, 1, 1); cv.fillStyle = '#000'; cv.fillStyle = c; cv.fillRect(0, 0, 1, 1); const d = cv.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const lum = ([r, g, b]) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(r) + .7152 * f(g) + .0722 * f(b); };
  const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
  const backdrop = (el) => {
    const layers = [];
    for (let n = el; n; n = n.parentElement) { const c = rgba(getComputedStyle(n).backgroundColor); if (c[3] > 0) { layers.push(c); if (c[3] === 1) break; } }
    return layers.reduceRight((under, top) => over(top, under), [255, 255, 255, 1]);
  };
  const cg = document.querySelector('.cg');
  const low = [];
  for (const el of cg.querySelectorAll('h1, p, a, li, label, legend, button, span, figcaption, input')) {
    if (el.type === 'radio') continue;
    const text = el.tagName === 'INPUT' ? el.value : [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim();
    if (!text) continue;
    const cs = getComputedStyle(el);
    const r = el.getBoundingClientRect();
    if (cs.visibility === 'hidden' || cs.display === 'none' || r.width < 2 || r.height < 2 || el.closest('[hidden]')) continue;
    const back = backdrop(el);
    const fg = rgba(cs.color);
    const a = lum(fg[3] < 1 ? over(fg, back) : fg), b = lum(back);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const px = parseFloat(cs.fontSize);
    const need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
    if (ratio < need) low.push(`${ratio.toFixed(2)}<${need} <${el.tagName.toLowerCase()} class="${el.className}"> "${text.slice(0, 30)}"`);
  }
  // text outside the gallery, on whatever the page paints behind it
  for (const el of document.querySelectorAll('main :is(h1, h2, p, a)')) {
    if (el.closest('.cg')) continue;
    const text = [...el.childNodes].filter((c) => c.nodeType === 3).map((c) => c.textContent).join('').trim();
    if (!text) continue;
    const cs = getComputedStyle(el);
    const back = backdrop(el);
    const fg = rgba(cs.color);
    const a = lum(fg[3] < 1 ? over(fg, back) : fg), b = lum(back);
    const ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
    const px = parseFloat(cs.fontSize);
    const need = px >= 24 || (px >= 18.66 && +cs.fontWeight >= 700) ? 3 : 4.5;
    if (ratio < need) low.push(`${ratio.toFixed(2)}<${need} outside the gallery <${el.tagName.toLowerCase()} class="${el.className}"> "${text.slice(0, 30)}"`);
  }
  return { bg: lum(backdrop(cg)), low };
}

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of ids) {
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      await page.goto(BASE + '/galleries', { waitUntil: 'networkidle' });
      await page.evaluate(([html, id, photo]) => {
        const doc = new DOMParser().parseFromString(html, 'text/html');
        document.head.insertAdjacentHTML('beforeend', doc.getElementById('plugin-css').innerHTML); // after the bundle, like the engine
        document.querySelector('main').innerHTML = doc.getElementById(id).innerHTML.replaceAll('/media/photo.jpg', photo);
        document.querySelectorAll('img[loading=lazy]').forEach((i) => { i.loading = 'eager'; });
      }, [fixture, id, photo]);
      await page.waitForLoadState('networkidle');

      const r = await page.evaluate(audit);
      if (r.bg > .05) problems.push(`${where}: gallery background is not dark`);
      for (const l of r.low) problems.push(`${where}: contrast ${l}`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);

      const want = notices[id];
      if (want) {
        const shown = await page.evaluate((s) => { const e = document.querySelector('.cg ' + s); return !!e && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && e.getBoundingClientRect().height > 0; }, want);
        if (!shown) problems.push(`${where}: ${want} is missing or hidden`);
      }

      // keyboard: Tab through the page, every control of the gallery must be reached and show a focus ring
      // (Tab stops once per radio group; the arrow keys move inside it)
      const total = await page.evaluate(() => {
        const all = [...document.querySelectorAll('.cg :is(a[href], button:not([disabled]), input:not([type=hidden]):not([disabled]), select, textarea)')];
        return new Set(all.map((e, i) => (e.type === 'radio' ? 'radio:' + e.name : i))).size;
      });
      const seen = new Set();
      for (let i = 0; i < 80 && seen.size < total; i++) {
        await page.keyboard.press('Tab');
        const f = await page.evaluate(() => {
          const e = document.activeElement;
          if (!e || !e.closest('.cg')) return null;
          const cs = getComputedStyle(e);
          const idx = [...document.querySelectorAll('.cg *')].indexOf(e);
          return { idx, what: `${e.tagName.toLowerCase()}.${e.className || e.getAttribute('type') || ''}`, ring: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0, shadow: cs.boxShadow !== 'none' };
        });
        if (f && !seen.has(f.idx)) {
          seen.add(f.idx);
          if (!f.ring && !f.shadow) problems.push(`${where}: no focus ring on ${f.what}`);
        }
      }
      if (seen.size < total) problems.push(`${where}: Tab reached ${seen.size} of ${total} controls`);
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where, `(${seen.size} controls)`);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
