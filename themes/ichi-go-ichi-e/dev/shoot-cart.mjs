// Dev only. Shoots the cart plugin fixture (dev/cart-fixture.html) inside seed pages.
// Usage: node themes/ichi-go-ichi-e/dev/shoot-cart.mjs <base> <outdir>
// Run the site first: scripts/dev-site.sh retail themes/ichi-go-ichi-e --serve
// Light and dark, 1440 and 390 wide. Fails on console errors, on horizontal
// overflow at 390, on axe critical/serious violations when AXE_JS is set, on a plugin page section that does not start at the header's
// left edge at 390, and when the control it focuses shows no focus outline.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/ichi-go-ichi-e-cart';
mkdirSync(OUT, { recursive: true });
// AXE_JS=<path to axe.min.js> (any axe-core 4.x) adds an axe run: critical and serious violations fail.
const AXE = process.env.AXE_JS ? readFileSync(process.env.AXE_JS, 'utf8') : '';
const fixture = readFileSync(new URL('./cart-fixture.html', import.meta.url), 'utf8');
// id: [path, host, mode (replace when empty), control to focus]
const product = '/products/waffle-tea-towel';
const hosts = {
  'buy-basic': [product, '.ig-product__summary', 'after', 'input[name=variant]:checked'],
  'buy-specs': [product, '.ig-product__summary', 'after', '.cart-buy__add'],
  'buy-steps': [product, '.ig-product__summary', 'after', '.cart-buy__qty'],
  lines: ['/cart', 'main', '', '.cart-line .cart-button:not([disabled])'],
  'lines-empty': ['/cart', 'main', '', 'a'],
  notice: ['/cart', 'main', '', 'a'],
  checkout: ['/checkout', 'main', '', '.cart-method input'],
  'checkout-pickup': ['/checkout', 'main', '', '.cart-ticks input'],
  'checkout-region': ['/checkout', 'main', '', '.cart-region'],
  pay: ['/checkout', 'main', '', '.cart-pay a.cart-button'],
  'pay-restart': ['/checkout', 'main', '', '.cart-pay .cart-button'],
  order: ['/order', 'main', '', 'a'],
  'order-address': ['/order', 'main', '', 'a'],
  'order-pending': ['/order', 'main', '', 'a'],
  withdraw: ['/order', 'main', '', '.cart-button'],
  'buy-opt': [product, '.ig-product__summary', 'after', '.cart-opt__value input:checked'],
  'buy-opt-pairs': [product, '.ig-product__summary', 'after', '.cart-opt__value input:checked'],
  'buy-alert': [product, '.ig-product__summary', 'after', '.cart-alert input[type=email]'],
  'lines-code': ['/cart', 'main', '', '.cart-code input[name=code]'],
  'checkout-email': ['/checkout', 'main', '', '.cart-email input'],
  'checkout-postcode': ['/checkout', 'main', '', '.cart-postcode'],
  collection: ['/shop', 'main', '', '.cart-sort'],
  'order-dl': ['/order', 'main', '', '.cart-dl a'],
  'gift-card': ['/order', 'main', '', '.cart-gc input'],
  lookup: ['/order', 'main', '', '.cart-lookup input'],
  account: ['/order', 'main', '', '.cart-account .cart-button'],
  'badge-sold-out': ['/shop', '.ig-grid > .ig-card:nth-child(1) .ig-card__media', 'append', '.ig-card__link'],
  'badge-low': ['/shop', '.ig-grid > .ig-card:nth-child(2) .ig-card__media', 'append', '.ig-card__link'],
};
const photo = ((await (await fetch(BASE + product)).text()).match(/src="(\/media\/[^"]+)"/) || [])[1] || '';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];

const ONLY = process.env.ONLY ? process.env.ONLY.split(',') : null;
for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const [id, [path, sel, insert, focus]] of Object.entries(hosts)) {
      if (ONLY && !ONLY.includes(id)) continue;
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
      page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
      await page.goto(BASE + path);
      await page.evaluate(([html, tid, host, insert, photo]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
        const out = t.innerHTML.replaceAll('/media/photo.jpg', photo);
        const el = document.querySelector(host);
        if (insert === 'after') el.insertAdjacentHTML('afterend', out);
        else if (insert === 'append') el.insertAdjacentHTML('beforeend', out);
        else el.innerHTML = out;
      }, [fixture, id, sel, insert, photo]);
      await page.keyboard.press('Tab');
      const target = page.locator(focus).first();
      await target.focus();
      const ring = await target.evaluate((el) => { const s = getComputedStyle(el); const p = el.closest('label, .ig-card'); const ps = p && getComputedStyle(p); return (s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0) || (ps && ps.outlineStyle !== 'none' && parseFloat(ps.outlineWidth) > 0); });
      if (!ring) problems.push(`${where}: no focus outline on ${focus}`);
      if (w === 390 && insert === '') {
        const edges = await page.evaluate(() => {
          const sec = document.querySelector('main > .hm-section');
          const cart = sec && sec.querySelector('.cart');
          const hd = document.querySelector('.ig-header__inner');
          return cart && hd ? [Math.round(cart.getBoundingClientRect().left), Math.round(hd.getBoundingClientRect().left + parseFloat(getComputedStyle(hd).paddingLeft))] : null;
        });
        if (edges && edges[0] !== edges[1]) problems.push(`${where}: side padding ${edges[0]}px, header ${edges[1]}px`);
      }
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      if (w === 390 && id.startsWith('buy-')) {
        const h = await page.evaluate(() => document.querySelector('.ig-product__buy').getBoundingClientRect().height);
        if (h > 450) problems.push(`${where}: pinned buy bar is ${Math.round(h)}px of 900`);
        const add = await page.evaluate(() => { const b = document.querySelector('.ig-product__buy .cart-buy__add').getBoundingClientRect(); return [b.top, b.bottom, innerHeight]; });
        if (add[0] < 0 || add[1] > add[2]) problems.push(`${where}: Add to cart is outside the viewport (${Math.round(add[0])}-${Math.round(add[1])} of ${add[2]})`);
      }
      if (AXE) {
        await page.evaluate(AXE);
        const v = await page.evaluate(async () => (await axe.run(document, { resultTypes: ['violations'] })).violations
          .filter((x) => x.impact === 'critical' || x.impact === 'serious').map((x) => `${x.id}: ${x.nodes.map((n) => n.target.join(' ')).join(', ')}`));
        v.forEach((m) => problems.push(`${where}: axe ${m}`));
      }
      await page.screenshot({ path: `${OUT}/cart-${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
