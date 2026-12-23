// Dev only. Checks that every page of the dev seed has exactly one <h1> and that it is drawn or read aloud
// (scripts/shoot.mjs only warns about the count). The seed holds pages whose first content block repeats
// the page name (house-rules, booking-terms): they must keep the page head's h1.
// Usage: node themes/kasumi/dev/check-h1.mjs <base>
// Run the site first: scripts/dev-site.sh studio themes/kasumi --serve
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const seed = JSON.parse(readFileSync(new URL('./seed.json', import.meta.url), 'utf8'));
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const problems = [];
for (const { path } of seed.shots) {
  await page.goto(BASE + path);
  const h1 = await page.evaluate(() => [...document.querySelectorAll('h1')].map((h) => ({
    text: h.textContent.trim().slice(0, 30),
    shown: getComputedStyle(h).display !== 'none' && getComputedStyle(h).visibility !== 'hidden',
  })));
  const shown = h1.filter((h) => h.shown);
  if (h1.length !== 1 || shown.length !== 1) problems.push(`${path}: ${h1.length} <h1> (${shown.length} shown): ${h1.map((h) => h.text).join(' | ')}`);
  else console.log('ok  ', path, '-', h1[0].text);
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
