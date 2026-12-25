// Dev only. Shoots the plugin fixtures (tickets, cart, members) inside seed pages of the museum site type.
// Usage: node themes/omotenashi/dev/shoot-fixtures.mjs <base-url> <out-dir>
// Run the site first: scripts/dev-site.sh museum themes/omotenashi --serve
// The seeder installs no plugin, so each fixture template is swapped into a page the way the plugin would
// print it. 1440 and 390 wide. Fails on console errors and on horizontal overflow.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/omotenashi-fixtures';
mkdirSync(OUT, { recursive: true });
const read = (n) => readFileSync(new URL(`./${n}-fixture.html`, import.meta.url), 'utf8');
const files = { tickets: read('tickets'), cart: read('cart'), members: read('members') };
const product = '/products/print-low-water-a3';
// [fixture file, template id, page path, container selector, mode]
// replace: the template becomes the container's content; append: it is added at the end of the container.
const cases = [
  ['tickets', 'weekly-times', '/tickets', '.om-adm__panel', 'replace'],
  ['tickets', 'book-time', '/tickets', '.om-adm__panel', 'replace'],
  ['tickets', 'book-time-open', '/tickets', '.om-adm__panel', 'replace'],
  ['cart', 'buy-basic', product, '.om-prod__text', 'append'],
  ['cart', 'buy-opt', product, '.om-prod__text', 'append'],
  ['cart', 'lines', '/cart', 'main', 'replace'],
  ['cart', 'checkout', '/checkout', 'main', 'replace'],
  ['cart', 'pay', '/checkout', 'main', 'replace'],
  ['cart', 'order', '/order', 'main', 'replace'],
  ['members', 'pricing', '/subscribe', 'main', 'replace'],
  ['members', 'signin', '/signin', 'main', 'replace'],
  ['members', 'account', '/account', 'main', 'replace'],
];
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
for (const [file, tid, path, sel, mode] of cases) {
  for (const w of [1440, 390]) {
    const where = `${file}/${tid} ${w}`;
    const ctx = await browser.newContext({ viewport: { width: w, height: 900 } });
    const page = await ctx.newPage();
    page.on('console', (m) => { if (m.type() === 'error' && !/status of 40[44]/.test(m.text())) problems.push(`${where}: console: ${m.text()}`); });
    page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
    await page.goto(BASE + path);
    const done = await page.evaluate(([html, tid, sel, mode]) => {
      const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
      const host = document.querySelector(sel);
      if (!t || !host) return false;
      if (mode === 'replace') host.innerHTML = t.innerHTML; else host.insertAdjacentHTML('beforeend', t.innerHTML);
      return true;
    }, [files[file], tid, sel, mode]);
    if (!done) problems.push(`${where}: no template or no ${sel} on ${path}`);
    if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
    await page.screenshot({ path: `${OUT}/${file}-${tid}-${w}.png`, fullPage: true });
    console.log('ok  ', where);
    await ctx.close();
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
