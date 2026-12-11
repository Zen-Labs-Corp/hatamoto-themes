// Dev only. The phone header must keep its controls on screen with a long site
// name and a header call to action. The seed has neither, so this rewrites the
// header in the page the way partials/header.html prints it (a 32 character name,
// a CTA, the mode toggle shown as the engine script shows it), then checks that
// the menu, search, mode toggle and CTA lie inside the viewport. Core clips
// overflow (body overflow-x: clip), so scrollWidth cannot see this.
// Usage: node themes/ichi-go-ichi-e/dev/check-header.mjs <base> [outdir]
// Run the site first: scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/ichi-go-ichi-e-header';
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
for (const w of [390, 320]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: 800 } })).newPage();
  await page.goto(BASE + '/', { waitUntil: 'networkidle' });
  await page.evaluate(() => {
    document.querySelector('.ig-brand__name').textContent = 'The Harrow Lane Goods Company Ltd';
    document.querySelector('.ig-mode').removeAttribute('hidden');
    const a = document.createElement('a');
    a.className = 'hm-btn ig-header__cta'; a.href = '/contact'; a.textContent = 'Visit the shop';
    document.querySelector('.ig-header__end').append(a);
  });
  const rects = await page.evaluate(() => ['.ig-menu > summary', '.ig-hsearch-link', '.ig-mode', '.ig-header__cta', '.ig-brand'].map((s) => {
    const r = document.querySelector(s).getBoundingClientRect();
    return { s, left: r.left, right: r.right, width: r.width };
  }));
  for (const r of rects) {
    if (r.left < 0 || r.right > w + 0.5) problems.push(`${w}: ${r.s} spans ${r.left.toFixed(0)}..${r.right.toFixed(0)}, outside 0..${w}`);
    if (r.width < 40) problems.push(`${w}: ${r.s} is ${r.width.toFixed(0)}px wide`);
  }
  await page.screenshot({ path: `${OUT}/header-${w}.png`, clip: { x: 0, y: 0, width: w, height: 160 } });
  console.log(w, rects.map((r) => `${r.s} ${r.left.toFixed(0)}..${r.right.toFixed(0)}`).join(' | '));
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('check-header: OK');
