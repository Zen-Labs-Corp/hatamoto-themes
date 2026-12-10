// Dev only. Checks the home page's bands against an empty block wrapper.
// Usage: node themes/kasumi/dev/check-bands.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh studio themes/kasumi --serve
// Light and dark, 1440 and 390 wide. Injects an empty
// <section class="hm-section ..."></section> (what a block that prints nothing
// leaves behind) after the first home section and fails when it is displayed,
// when it is hidden with the preview marker on <html>, or when the background
// of any other home section changes (the bands keep alternating). It also
// compares the un-injected home with the 0.1.0 look: every even-position
// section (the call to action included) sits on the band colour, every odd one
// does not.
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kasumi-bands';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    const where = `home ${mode} ${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
    if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error') problems.push(`${where}: console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
    await page.goto(BASE + '/');
    const before = await page.evaluate(() => [...document.querySelectorAll('main > .hm-section')].map((s) => getComputedStyle(s).backgroundColor));
    if (before.length < 4) problems.push(`${where}: only ${before.length} home sections, the check would pass vacuously`);
    const band = await page.evaluate(() => {
      const p = document.createElement('div');
      p.style.background = 'var(--km-band)';
      document.body.append(p);
      const c = getComputedStyle(p).backgroundColor;
      p.remove();
      return c;
    });
    before.forEach((bg, i) => {
      const want = i % 2 === 1;
      if ((bg === band) !== want) problems.push(`${where}: section ${i + 1} is ${bg}, ${want ? 'must be' : 'must not be'} the band ${band}`);
    });
    const res = await page.evaluate(() => {
      const main = document.querySelector('main');
      const secs = main.querySelectorAll(':scope > .hm-section');
      const empty = document.createElement('section');
      empty.className = 'hm-section hm-section--reviews';
      empty.setAttribute('data-hm-section', 'empty-test');
      secs[0].after(empty); // shifts the parity of every later band
      const hidden = getComputedStyle(empty).display === 'none';
      const after = [...main.querySelectorAll(':scope > .hm-section')].filter((s) => s !== empty).map((s) => getComputedStyle(s).backgroundColor);
      return { hidden, after };
    });
    await page.screenshot({ path: `${OUT}/home-empty-${mode}-${w}.png`, fullPage: true });
    const shownInPreview = await page.evaluate(() => {
      document.documentElement.setAttribute('data-hm-preview', 'true');
      return getComputedStyle(document.querySelector('[data-hm-section="empty-test"]')).display !== 'none';
    });
    if (!res.hidden) problems.push(`${where}: empty section is displayed`);
    if (!shownInPreview) problems.push(`${where}: empty section hidden in preview`);
    res.after.forEach((bg, i) => { if (bg !== before[i]) problems.push(`${where}: band ${i} ${before[i]} -> ${bg}`); });
    console.log('ok  ', where);
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
