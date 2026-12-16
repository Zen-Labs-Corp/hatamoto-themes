// Dev only. Shoots the table-booking fixture (dev/tb-fixture.html) inside a seed page.
// Usage: node themes/itadakimasu/dev/shoot-tb.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh restaurant themes/itadakimasu --serve
// Light and dark, 1440 and 390 wide. Fails on a console error, on horizontal
// overflow at 390, on a plugin section that is not dark in dark mode, when
// the empty plugin-absent wrapper takes up room, and when the first control
// reached with Tab inside main has no visible focus outline.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/itadakimasu-tb';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./tb-fixture.html', import.meta.url), 'utf8');
const ids = [...fixture.matchAll(/<template id="([^"]+)"/g)].map((m) => m[1]);
// a seed photo that loads, for the cards
const page0 = await (await fetch(BASE + '/experiences/tasting-menu')).text();
const photo = (page0.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const noFocus = new Set(['tb_notice', 'menu_key', 'plugin-absent', 'tb_enquiry_sent', 'tb_gift_thanks']); // nothing to focus

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of ids) {
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      await page.goto(BASE + '/privacy', { waitUntil: 'networkidle' });
      await page.evaluate(([html, id, photo]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById(id);
        document.querySelector('main').innerHTML = t.innerHTML.replaceAll('/media/photo.jpg', photo);
      }, [fixture, id, photo]);
      await page.waitForLoadState('networkidle');
      if (mode === 'dark' && (await page.evaluate(() => document.documentElement.dataset.theme)) !== 'dark') problems.push(`${where}: not dark`);
      if (id === 'plugin-absent') {
        const h = await page.evaluate(() => document.querySelector('main .hm-section--booking_widget').getBoundingClientRect().height);
        if (h > 1) problems.push(`${where}: empty section is ${h}px tall`);
      }
      if (!noFocus.has(id)) {
        let ring = null;
        for (let i = 0; i < 40 && ring === null; i++) {
          await page.keyboard.press('Tab');
          ring = await page.evaluate(() => {
            const a = document.activeElement;
            if (!a || !a.closest('main')) return null;
            // a hidden radio shows its ring on the tile (label) around it
            return [a, a.closest('label')].some((el) => { if (!el) return false; const s = getComputedStyle(el); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0; });
          });
        }
        if (ring !== true) problems.push(`${where}: no visible focus outline in main`);
      }
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      await page.screenshot({ path: `${OUT}/tb-${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
