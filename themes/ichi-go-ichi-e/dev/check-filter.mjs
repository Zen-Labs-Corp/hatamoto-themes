// Dev only. The phone filter sheet with its script: focus moves into the sheet,
// Tab never reaches the page behind it (it may wrap to the browser), Escape closes it and focus returns to "Filter and sort".
// Also checks that with scripts off the Close link is the first control of the sheet.
// Usage: node themes/ichi-go-ichi-e/dev/check-filter.mjs <base>
// Run the site first: scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve
import { createRequire } from 'node:module';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const want = (ok, msg) => { if (!ok) problems.push(msg); };
const active = (page) => page.evaluate(() => { const a = document.activeElement; return a.className || a.tagName; });

const page = await (await browser.newContext({ viewport: { width: 390, height: 800 } })).newPage();
await page.goto(BASE + '/shop', { waitUntil: 'networkidle' });
await page.click('.ig-filterbtn');
want((await active(page)) === 'ig-filters__close', `open: focus is on ${await active(page)}, want the Close link`);
want(await page.evaluate(() => document.querySelector('.ig-header').inert), 'open: header is not inert');
want(await page.evaluate(() => document.getElementById('ig-results').inert), 'open: results are not inert');
await page.keyboard.press('Escape');
want((await active(page)) === 'ig-filterbtn', `Escape: focus is on ${await active(page)}, want the Filter button`);
want(await page.evaluate(() => !document.querySelector('[inert]')), 'Escape: something is still inert');
want(await page.evaluate(() => location.hash) !== '#filter', 'Escape: the sheet is still the target');
await page.goto(BASE + '/shop#filter', { waitUntil: 'networkidle' });
want((await active(page)) === 'ig-filters__close', 'direct #filter: focus not in the sheet');
for (let i = 0; i < 12; i++) {
  await page.keyboard.press('Tab');
  want(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('#filter')), `Tab ${i + 1}: focus reached the page behind (${await active(page)})`);
}

const plain = await (await browser.newContext({ viewport: { width: 390, height: 800 }, javaScriptEnabled: false })).newPage();
await plain.goto(BASE + '/shop#filter', { waitUntil: 'networkidle' });
want(await plain.evaluate(() => document.querySelector('#filter').firstElementChild.className === 'ig-filters__close' && getComputedStyle(document.querySelector('#filter')).display === 'block'), 'no JS: the sheet does not open with Close first');
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('check-filter: OK');
