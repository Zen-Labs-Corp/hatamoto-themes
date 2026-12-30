// Phones: a bottom Popups bar must not overlap the call bar, and the page must reserve room for both.
// Usage: node themes/hearth/dev/check-callbar-popups.mjs   (needs npm ci in scripts/ and Chrome)
import { chromium } from '../../../scripts/node_modules/playwright-core/index.mjs';
import { fileURLToPath } from 'node:url';

const fixture = fileURLToPath(new URL('./callbar-popups-fixture.html', import.meta.url));
const H = 844;
const browser = await chromium.launch({
  executablePath: process.env.CHROME || '/usr/bin/google-chrome',
  args: ['--no-sandbox', '--font-render-hinting=none'],
});
let failed = 0;
const check = (name, ok, detail) => { if (!ok) failed++; console.log(`${ok ? 'ok  ' : 'FAIL'} ${name} (${detail})`); };

const measure = (page) => page.evaluate(() => {
  const r = (s) => { const e = document.querySelector(s); if (!e) return null; const b = e.getBoundingClientRect(); return { top: b.top, bottom: b.bottom, height: b.height }; };
  return { call: r('.ht-callbar'), bar: r('.hm-popups-bar'), pad: parseFloat(getComputedStyle(document.body).paddingBottom) };
});

// (a) bottom bar showing: above the call bar, both reserved
{
  const page = await browser.newPage({ viewport: { width: 390, height: H } });
  await page.goto('file://' + fixture);
  await page.evaluate(() => document.documentElement.style.setProperty('--hm-popups-bottom-h', '48px'));
  const m = await measure(page);
  const d = JSON.stringify(m);
  check('a: call bar sits at the bottom edge', Math.abs(m.call.bottom - H) < 0.5, d);
  check('a: popups bar does not overlap the call bar', m.bar.bottom <= m.call.top + 0.5, d);
  check('a: body reserves call bar + popups bar', m.pad >= m.call.height + m.bar.height - 0.5, d);
  await page.close();
}

// (b) no bar (closed or not configured): the 2.1.0 layout
{
  const page = await browser.newPage({ viewport: { width: 390, height: H } });
  await page.goto('file://' + fixture);
  await page.evaluate(() => { document.documentElement.classList.add('hm-popups-no-bottom'); document.querySelector('.hm-popups-bar').remove(); });
  const m = await measure(page);
  const d = JSON.stringify(m);
  check('b: call bar sits at the bottom edge', Math.abs(m.call.bottom - H) < 0.5, d);
  check('b: body padding is the call bar height only', Math.abs(m.pad - 65) < 0.5, d);
  await page.close();
}

await browser.close();
process.exit(failed ? 1 : 0);
