// Dev only. The cart drawer and the header count, with the cart plugin stubbed (its stylesheet link is
// added to every page, /p/cart/summary answers a fixed JSON). Checks: the count, the modal dialog,
// focus inside and kept there with Tab, Escape closes and focus returns to the opener (also from the
// phone menu), text only (a title holding "<img>" makes no img), the only /p/ request is
// GET /p/cart/summary, a failing summary falls back to /cart, no request and no shift of the cart button without the
// plugin, and with scripts off the Cart link goes to /cart and no dialog exists.
// AXE_JS=<path to axe.min.js> (any axe-core 4.x) adds an axe run on the open drawer: critical and serious fail.
// Usage: node themes/ichi-go-ichi-e/dev/check-drawer.mjs <base>
// Run the site first: scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const AXE = process.env.AXE_JS ? readFileSync(process.env.AXE_JS, 'utf8') : '';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const want = (ok, msg) => { if (!ok) problems.push(msg); };
const PAGE = '/products/waffle-tea-towel';
const summary = {
  count: 3,
  lines: [
    { title: 'Waffle tea towel <img src=x>', variant_label: 'Moss', qty: 2, price_text: '£28.00' },
    { title: 'Smoked sea salt', variant_label: '', qty: 1, price_text: '£7.50' },
  ],
  subtotal_text: '£35.50',
  currency: 'GBP',
};

// a context where the cart plugin "exists": its stylesheet link is added to each page and the summary is stubbed
async function stubbed(width, { summaryStatus = 200, plugin = true } = {}) {
  const ctx = await browser.newContext({ viewport: { width, height: 800 } });
  const requests = [];
  const page = await ctx.newPage();
  page.on('request', (r) => { if (new URL(r.url()).pathname.startsWith('/p/')) requests.push(`${r.method()} ${new URL(r.url()).pathname}`); });
  if (plugin) {
    await page.route('**/p/cart/assets/plugin.css', (r) => r.fulfill({ status: 200, contentType: 'text/css', body: '' }));
    await page.route('**/p/cart/summary', (r) => (summaryStatus === 200
      ? r.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(summary) })
      : r.fulfill({ status: summaryStatus, contentType: 'text/plain', body: 'no' })));
    await page.route((u) => u.origin === BASE && !u.pathname.startsWith('/p/') && !u.pathname.startsWith('/theme/') && !u.pathname.startsWith('/media/'), async (route) => {
      if (route.request().resourceType() !== 'document') return route.continue();
      const res = await route.fetch();
      const body = (await res.text()).replace('</head>', '<link rel="stylesheet" href="/p/cart/assets/plugin.css"></head>');
      await route.fulfill({ response: res, body });
    });
  }
  return { ctx, page, requests };
}
const focusInside = (page) => page.evaluate(() => !!document.activeElement.closest('dialog.ig-drawer'));
const axe = async (page, where) => {
  if (!AXE) return;
  await page.evaluate(AXE);
  const res = await page.evaluate(() => axe.run(document.querySelector('dialog.ig-drawer'), { resultTypes: ['violations'] }));
  for (const v of res.violations.filter((x) => x.impact === 'critical' || x.impact === 'serious')) problems.push(`${where}: axe ${v.id} (${v.impact}): ${v.nodes.length} node(s)`);
};

for (const w of [1440, 390]) {
  const { ctx, page, requests } = await stubbed(w);
  await page.goto(BASE + PAGE, { waitUntil: 'networkidle' });
  const link = w === 1440 ? '.ig-nav a[href$="/cart"]' : '.ig-cartbtn';
  const labels = await page.evaluate(() => [...document.querySelectorAll('.ig-header a[href$="/cart"]')].map((a) => `${a.getAttribute('aria-label') || ''}|${a.querySelector('.ig-count')?.textContent || ''}`));
  want(labels.length > 0 && labels.every((l) => l.endsWith('|3') && (l.startsWith('Cart, 3 items') || l.startsWith('|'))), `${w}: count: ${JSON.stringify(labels)}`);
  await page.locator(link).first().focus();
  await page.keyboard.press('Enter');
  await page.waitForSelector('dialog.ig-drawer[open]');
  want(await page.evaluate(() => document.querySelector('dialog.ig-drawer').matches(':modal')), `${w}: the drawer is not modal`);
  want(await focusInside(page), `${w}: focus is not in the drawer`);
  want(await page.evaluate(() => !document.querySelector('dialog.ig-drawer img') && document.querySelector('dialog.ig-drawer').textContent.includes('<img src=x>')), `${w}: titles are not written as text`);
  want(await page.evaluate(() => document.querySelector('.ig-drawer__sum').textContent.includes('£35.50') && !!document.querySelector('.ig-drawer__go[href$="/checkout"]') && !!document.querySelector('.ig-drawer__view[href$="/cart"]')), `${w}: subtotal or links missing`);
  for (let i = 0; i < 12; i++) {
    await page.keyboard.press('Tab');
    want(await page.evaluate(() => document.activeElement === document.body || !!document.activeElement.closest('dialog.ig-drawer')), `${w}: Tab ${i + 1} left the drawer`);
  }
  await axe(page, `${w} drawer`);
  await page.keyboard.press('Escape');
  await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
  want(await page.evaluate(() => !document.querySelector('dialog.ig-drawer[open]')), `${w}: Escape did not close`);
  want(await page.evaluate((s) => document.activeElement === document.querySelector(s), link), `${w}: focus did not return to ${link}`);
  want(JSON.stringify([...new Set(requests.filter((r) => !r.endsWith('plugin.css')))]) === '["GET /p/cart/summary"]', `${w}: requests ${JSON.stringify([...new Set(requests)])}`);
  if (w === 390) {
    await page.click('.ig-menu > summary');
    await page.locator('.ig-menu__list a[href$="/cart"]').first().click();
    await page.waitForSelector('dialog.ig-drawer[open]');
    want(await page.evaluate(() => !document.querySelector('.ig-menu[open]')), '390: the menu sheet stays open behind the drawer');
    await page.click('.ig-drawer__close');
    await page.evaluate(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r))));
    want(await page.evaluate(() => document.activeElement.classList.contains('ig-cartbtn')), `390: after the menu route focus is on ${await page.evaluate(() => document.activeElement.outerHTML.slice(0, 80))}, want the cart button`);
  }
  await ctx.close();
}

{ // the summary fails: the link just goes to /cart
  const { ctx, page } = await stubbed(1440, { summaryStatus: 404 });
  await page.goto(BASE + PAGE, { waitUntil: 'networkidle' });
  await Promise.all([page.waitForURL('**/cart'), page.click('.ig-nav a[href$="/cart"]')]);
  want(new URL(page.url()).pathname === '/cart', 'summary 404: did not go to /cart');
  await ctx.close();
}

{ // no plugin: no request, no layout shift, no dialog
  const { ctx, page, requests } = await stubbed(1440, { plugin: false });
  await page.addInitScript(() => { window.__cls = 0; new PerformanceObserver((l) => { for (const e of l.getEntries()) if (!e.hadRecentInput && e.sources.some((s) => s.node && s.node.closest && s.node.closest('.ig-cartbtn, .ig-count'))) window.__cls += e.value; }).observe({ type: 'layout-shift', buffered: true }); });
  await page.goto(BASE + PAGE, { waitUntil: 'networkidle' });
  want(requests.length === 0, `no plugin: requests ${JSON.stringify(requests)}`);
  want((await page.evaluate(() => window.__cls)) === 0, `no plugin: the cart button shifts the header, layout shift ${await page.evaluate(() => window.__cls)} on load`);
  want(await page.evaluate(() => !document.querySelector('dialog')), 'no plugin: a dialog exists');
  await ctx.close();
}

{ // scripts off
  const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, javaScriptEnabled: false });
  const page = await ctx.newPage();
  await page.goto(BASE + PAGE, { waitUntil: 'networkidle' });
  want(await page.evaluate(() => /\/cart$/.test(document.querySelector('.ig-cartbtn')?.getAttribute('href') || '') && !document.querySelector('dialog')), 'no JS: cart link or dialog wrong');
  await Promise.all([page.waitForURL('**/cart'), page.click('.ig-cartbtn')]);
  await ctx.close();
}

await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('check-drawer: OK');
