// Dev only. Shoots the class-booking fixture (dev/class-fixture.html) inside a seed page.
// Usage: node themes/kasumi/dev/shoot-class.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh studio themes/kasumi --serve
// Light and dark, 1440 and 390 wide. Fails on console errors, horizontal
// overflow at 390, a plugin section that does not start at the header's left
// edge at 390, and a focus ring that is not drawn.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kasumi-class';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./class-fixture.html', import.meta.url), 'utf8');
// [path, host selector, insert mode (replace when empty), template id]
const hosts = {
  today: ['/', '.km-today .hm-container'],
  'today-empty': ['/', '.km-today .hm-container'],
  schedule: ['/schedule', 'main'],
  'schedule-empty': ['/schedule', 'main'],
  upcoming: ['/classes/reformer-foundations', '.km-entity__main', 'append'],
  teaches: ['/team/maya-brandt', '.km-entity__main', 'append'],
  'sheet-book': ['/book', 'main'],
  'sheet-waitlist': ['/book', 'main'],
  'sheet-cancel': ['/book', 'main'],
  account: ['/account', 'main'],
  pricing: ['/pricing', 'main'],
};
const ids = Object.keys(hosts);
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of ids) {
      const [path, sel, insert] = hosts[id];
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      await page.goto(BASE + path);
      await page.evaluate(([html, id, host, insert]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById(id);
        const el = document.querySelector(host);
        if (insert) el.insertAdjacentHTML('beforeend', t.innerHTML);
        else el.innerHTML = t.innerHTML;
        document.querySelectorAll('img[loading="lazy"]').forEach((i) => { i.loading = 'eager'; });
      }, [fixture, id, sel, insert]);
      // a keyboard press first, so focus() below draws the :focus-visible ring
      await page.keyboard.press('Tab');
      const ring = await page.evaluate(() => {
        const el = document.querySelector('.cb a, .cb button, .cb select, .cb input:not([type=hidden])');
        if (!el) return document.querySelector('.cb') ? undefined : null; // undefined: text only, nothing to focus
        el.focus();
        const s = getComputedStyle(el);
        return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) >= 2;
      });
      if (ring === false) problems.push(`${where}: no focus ring`);
      if (ring === null) problems.push(`${where}: no plugin element in the page`);
      if (w === 390 && sel === 'main') {
        const edges = await page.evaluate(() => {
          const cb = document.querySelector('main .cb');
          const hd = document.querySelector('.km-header__inner');
          return cb && hd ? [Math.round(cb.getBoundingClientRect().left), Math.round(hd.getBoundingClientRect().left)] : null;
        });
        if (edges && edges[0] !== edges[1]) problems.push(`${where}: side padding ${edges[0]}px, header ${edges[1]}px`);
      }
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
