// Dev only. Shoots the dealer fixture (dev/dealer-fixture.html) inside the dealer seed pages
// and checks the dealer journeys.
// Usage: node themes/hinata/dev/shoot-dealer.mjs <base> <outdir> [--no-phone | --wa-only]
// Run the site first, from the generated seed (see dev/README.md):
//   node themes/hinata/dev/dealer-seed.mjs [--no-phone | --wa-only]
//   DEV_SITE_SEED=build/dev/hinata-dealer-seed.json scripts/dev-site.sh dealer themes/hinata --serve
// Light and dark, 1440 and 390 wide. Fails on console errors and on horizontal overflow at 390.
// Also checks: the test drive fields and the home search with scripts off, no VIN or hidden
// registration in any page, the action bar (absent with --no-phone), and one font size and
// weight inside the credit block. Also: in-page links point at filled elements and no test drive
// link without the form, no mortgage estimate on a car, one h1 per page (the kit-shaped /terms
// gets its h1 from the first content headline), empty bands hidden, the stock count equals the
// grid, and a 404 with no "home" in its copy. At 390: alert box, List, feed and card title controls
// are at least 24px tall; enquiry and finance name, email and phone fields carry autocomplete (one already set is kept); and
// with forced colours a ticked chip looks different from an unticked one without changing its border width.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const noPhone = process.argv.includes('--no-phone');
const waOnly = process.argv.includes('--wa-only');
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/hinata-dealer-fixture';
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./dealer-fixture.html', import.meta.url), 'utf8');
const seedFile = process.env.DEALER_SEED
  ? new URL(process.env.DEALER_SEED, `file://${process.cwd()}/`)
  : new URL(`../../../build/dev/hinata-dealer-${noPhone ? 'nophone-' : waOnly ? 'waonly-' : ''}seed.json`, import.meta.url);
const seed = JSON.parse(readFileSync(seedFile, 'utf8'));
const shotPath = (name) => seed.shots.find((s) => s.name === name).path;
const CAR = shotPath('car-available');
const problems = [];

// [path, host selector, insert mode, template id]; mode replace swaps the host content,
// append and after add the template inside or behind the host.
const cases = {
  home: ['/'],
  'car-available': [CAR],
  'car-reserved': [shotPath('car-reserved')],
  'car-sold': [shotPath('car-sold')],
  search: ['/used-cars', 'main', 'append'],
  sold: ['/recently-sold', 'main', 'append'],
  alerts: ['/used-cars', 'main', 'append'],
  'pay-full': ['/finance', 'main', 'append'],
  'pay-full-car': [CAR, '.hin-ledger', 'after', 'pay-full'],
  finance: ['/finance', 'main', 'append'],
  px: ['/part-exchange', 'main', 'append'],
  credit: ['/', '.hin-footer__legal', 'before'],
  enquiry: [CAR, '.hin-venq__who', 'after'],
};

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const photoHtml = await (await fetch(BASE + CAR)).text();
const photo = (photoHtml.match(/src="(\/media\/[^"]+)"/) || [])[1] || '';

async function open(ctx, where, id) {
  const [path, host, mode, tid] = cases[id];
  const page = await ctx.newPage();
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) problems.push(`${where}: console: ${m.text()}`); });
  page.on('pageerror', (e) => problems.push(`${where}: ${e.message}`));
  await page.goto(BASE + path);
  if (host) {
    const found = await page.evaluate(([html, tid, host, mode, photo]) => {
      const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
      const el = document.querySelector(host);
      if (!t || !el) return false;
      const out = t.innerHTML.replaceAll('/media/photo.jpg', photo);
      // the fragment brings its own root id: replace a page element of that id (the form once core loads it)
      const tmp = document.createElement('div');
      tmp.innerHTML = out;
      const rid = tmp.firstElementChild && tmp.firstElementChild.id;
      if (rid) document.getElementById(rid)?.remove();
      if (mode === 'replace') el.innerHTML = out;
      else el.insertAdjacentHTML({ append: 'beforeend', after: 'afterend', before: 'beforebegin' }[mode], out);
      return true;
    }, [fixture, tid || id, host, mode, photo]);
    if (!found) problems.push(`${where}: no host ${host} or template ${tid || id}`);
  }
  return page;
}

for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const id of Object.keys(cases)) {
      const where = `${id} ${mode} ${w}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode });
      if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await open(ctx, where, id);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
      if (id.startsWith('pay-full')) {
        // CONC 3.5.5R: every piece of text in the credit block has one size and one weight
        const styles = await page.evaluate(() => {
          const out = new Set();
          document.querySelectorAll('.lst-pay, .lst-pay *').forEach((el) => {
            if (![...el.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim())) return;
            const cs = getComputedStyle(el);
            out.add(`${cs.fontSize} ${cs.fontWeight}`);
          });
          return [...out];
        });
        if (styles.length !== 1) problems.push(`${where}: credit block styles ${styles.join(' | ')}`);
        // rows: label and figure on one line, figure at the right edge; controls in the theme font; statement last
        const lay = await page.evaluate(() => {
          const box = document.querySelector('.lst-pay.lst-credit');
          const r = (el) => el.getBoundingClientRect();
          const rows = [...box.querySelectorAll('.lst-credit-list > div')].map((row) => {
            const dt = r(row.querySelector('dt')), dd = r(row.querySelector('dd')), rr = r(row);
            return { top: Math.abs(dd.top - dt.top), right: Math.abs(rr.right - dd.right) };
          });
          const font = getComputedStyle(document.body).fontFamily;
          const ctl = [...box.querySelectorAll('.lst-pay-field input, .lst-pay-field select, .lst-pay-go')].map((el) => ({
            font: getComputedStyle(el).fontFamily === font,
            h: r(el).height,
          }));
          const last = box.lastElementChild;
          const list = box.querySelector('.lst-credit-list');
          return { rows, ctl, statement: last.classList.contains('lst-credit-statement') && r(last).top >= r(list).bottom };
        });
        if (!lay.rows.length) problems.push(`${where}: credit block has no rows`);
        if (lay.rows.some((x) => x.top > 2)) problems.push(`${where}: credit row label and figure not on one line`);
        if (lay.rows.some((x) => x.right > 2)) problems.push(`${where}: credit figure not at the row's right edge`);
        if (lay.ctl.length !== 3) problems.push(`${where}: credit block has ${lay.ctl.length} controls, want 3`);
        if (lay.ctl.some((x) => !x.font)) problems.push(`${where}: credit control not in the theme font`);
        if (lay.ctl.some((x) => x.h < 44)) problems.push(`${where}: credit control under 44px tall`);
        if (!lay.statement) problems.push(`${where}: credit statement is not last, below the list`);
      }
      if (id === 'search' && w === 390) {
        // tap targets: the alert box, List link, feed link and card titles are at least 24px tall (WCAG 2.5.8)
        const small = await page.evaluate(() => {
          document.querySelector('.lst-alert').open = true;
          return ['.lst-alert-form input[type=email]', '.lst-alert-form button', '.lst-views a', '.lst-feed a', '.lst-name']
            .flatMap((sel) => [...document.querySelectorAll(sel)].map((el) => [sel, el.getBoundingClientRect().height]))
            .filter(([, h]) => h < 24).map(([sel, h]) => `${sel} is ${Math.round(h)}px tall`);
        });
        for (const s of small) problems.push(`${where}: ${s}`);
      }
      await page.screenshot({ path: `${OUT}/${id}-${mode}-${w}.png`, fullPage: true });
      console.log('ok  ', where);
      await ctx.close();
    }
  }
}

// Scripts off, 390 wide.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const page = await open(ctx, 'enquiry nojs', 'enquiry');
  const fields = page.locator('[data-hm-logic-value="test_drive"]');
  const n = await fields.count();
  if (!n) problems.push('enquiry nojs: no test drive fields');
  else {
    await page.locator('.hm-form__check:has(input[name="kind"][value="test_drive"])').click();
    if (!(await fields.first().isVisible())) problems.push('enquiry nojs: test drive fields hidden after choosing Book a test drive');
    await page.locator('.hm-form__check:has(input[name="kind"][value="info"])').click();
    if (await fields.first().isVisible()) problems.push('enquiry nojs: test drive fields visible after choosing Ask a question');
  }
  await ctx.close();

  const home = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
  const hp = await home.newPage();
  await hp.goto(BASE + '/');
  const make = hp.locator('select[name="f1"]');
  if (!(await make.count())) problems.push('home nojs: no search card');
  else {
    const m = await make.locator('option').nth(1).getAttribute('value');
    await make.selectOption(m);
    const model = await hp.locator(`select[name="f2"] optgroup[data-hin-make="${m}"] option`).first().getAttribute('value');
    await hp.locator('select[name="f2"]').selectOption(model);
    await Promise.all([hp.waitForURL(/\/used-cars\?/), hp.locator('.hin-vsearch button[type="submit"]').click()]);
    const u = new URL(hp.url());
    if (u.pathname !== '/used-cars' || u.searchParams.get('f1') !== m || u.searchParams.get('f2') !== model) problems.push(`home nojs: search went to ${u.pathname}${u.search}`);
  }
  await home.close();
}

// Alerts page: the Daily and Instant radios keep their natural size and sit level with their labels, and the labels are 44px.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 } });
  const page = await open(ctx, 'alerts radios', 'alerts');
  const r = await page.$$eval('.lst-alerts .lst-alert-freq label', (ls) => ls.map((l) => {
    const i = l.querySelector('input').getBoundingClientRect(), b = l.getBoundingClientRect();
    return { input: i.height, label: b.height, off: Math.abs((i.top + i.height / 2) - (b.top + b.height / 2)) };
  }));
  if (r.length !== 2) problems.push(`alerts radios: ${r.length} choices, want 2`);
  for (const x of r) {
    if (x.input > 30) problems.push(`alerts radios: radio is ${Math.round(x.input)}px tall`);
    if (x.label < 43.5) problems.push(`alerts radios: label is ${Math.round(x.label)}px tall, want 44`);
    if (x.off > 2) problems.push(`alerts radios: radio is ${Math.round(x.off)}px off the label centre`);
  }
  await page.close();
  await ctx.close();
}

// Autofill hints: the dealer script gives enquiry name, email and phone fields their autocomplete token.
// The fixture forms are inserted after the page script ran, so the script runs again on them.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 } });
  const want = { name: 'name', email: 'email', phone: 'tel' };
  for (const id of ['enquiry', 'finance', 'px']) {
    const page = await open(ctx, `autocomplete ${id}`, id);
    const src = await page.evaluate(() => fetch([...document.scripts].find((s) => /hinata-dealer/.test(s.src)).src).then((r) => r.text()));
    await page.evaluate(src);
    const got = await page.$$eval('.hm-form input[name="name"], .hm-form input[name="email"], .hm-form input[name="phone"]', (els) => els.map((e) => [e.name, e.getAttribute('autocomplete')]));
    if (!got.length) problems.push(`autocomplete ${id}: no name, email or phone field`);
    // the px email field ships its own token in the fixture and must keep it
    for (const [n, v] of got) {
      const w = id === 'px' && n === 'email' ? 'work email' : want[n];
      if (v !== w) problems.push(`autocomplete ${id}: ${n} has autocomplete ${v}, want ${w}`);
    }
    await page.close();
  }
  await ctx.close();
}

// Forced colours: a ticked choice chip must look different from an unticked one (finance chips, test drive kind).
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, forcedColors: 'active' });
  for (const id of ['finance', 'enquiry']) {
    const page = await open(ctx, `forced colours ${id}`, id);
    const group = id === 'finance' ? '.hm-form[action="/forms/listing-finance/submit"] .hm-form__field--radio' : '.hin-venq .hm-form__field--radio:has(input[name="kind"])';
    const looks = await page.$$eval(`${group} .hm-form__check`, (els) => els.map((e) => {
      const cs = getComputedStyle(e);
      return [e.querySelector('input').checked, `${cs.borderTopColor} ${cs.borderBottomColor} ${cs.outlineStyle} ${cs.outlineColor}`, `${cs.borderTopWidth} ${cs.borderBottomWidth}`];
    }));
    const on = looks.find(([c]) => c), off = looks.find(([c]) => !c);
    if (!on || !off) problems.push(`forced colours ${id}: need one checked and one unchecked chip`);
    else if (on[1] === off[1]) problems.push(`forced colours ${id}: checked chip looks like an unchecked one (${on[1]})`);
    else if (on[2] !== off[2]) problems.push(`forced colours ${id}: border width changes when ticked (${off[2]} to ${on[2]}), the chip would move`);
    await page.close();
  }
  await ctx.close();
}

// No VIN anywhere, a registration only on a car that shows it.
{
  const hidden = seed.entries.listing.filter((e) => !e.attributes.show_registration).map((e) => e.attributes.registration).filter(Boolean);
  const paths = new Set(seed.shots.filter((s) => !s.status).map((s) => s.path));
  for (const e of seed.entries.listing) paths.add(`/used-cars/${e.slug}`);
  for (const p of paths) {
    const html = await (await fetch(BASE + p)).text();
    if (html.includes('ZZZSAMPLE')) problems.push(`${p}: a VIN is printed`);
    for (const r of hidden) if (html.includes(r)) problems.push(`${p}: registration ${r} is printed`);
  }
}

// The action bar: Call and WhatsApp with a phone, WhatsApp alone with only that, nothing without an action.
{
  const ctx = await browser.newContext({ viewport: { width: 390, height: 900 } });
  const page = await ctx.newPage();
  await page.goto(BASE + CAR);
  const bar = await page.locator('.hin-cbar').count();
  const tel = await page.locator('.hin-cbar a[href^="tel:"]').count();
  const wa = await page.locator('.hin-cbar a[href^="https://wa.me/"]').count();
  if (noPhone && bar) problems.push('action bar: present with no phone, no WhatsApp and no form');
  if (!noPhone && !waOnly && !(tel && wa)) problems.push(`action bar: tel ${tel}, WhatsApp ${wa}`);
  if (waOnly && (tel || !wa)) problems.push(`action bar: WhatsApp-only site has tel ${tel}, WhatsApp ${wa}`);
  if (!noPhone && wa) {
    const href = await page.locator('.hin-cbar a[href^="https://wa.me/"]').first().getAttribute('href');
    if (href !== 'https://wa.me/441134960123') problems.push(`action bar: WhatsApp link ${href}`);
  }
  if (bar) {
    // the page ends clear of the fixed bar, and anchors clear of the sticky header
    const m = await page.evaluate(() => ({
      bar: document.querySelector('.hin-cbar').offsetHeight,
      pad: parseFloat(getComputedStyle(document.body).paddingBottom),
      sb: parseFloat(getComputedStyle(document.documentElement).scrollPaddingBottom) || 0,
      st: parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0,
      head: document.querySelector('.hin-header').offsetHeight,
    }));
    if (m.pad < m.bar) problems.push(`action bar: body padding ${m.pad} is below the bar height ${m.bar}`);
    if (m.sb < m.bar) problems.push(`action bar: scroll-padding-bottom ${m.sb} is below the bar height ${m.bar}`);
    if (m.st < m.head) problems.push(`action bar: scroll-padding-top ${m.st} is below the header height ${m.head}`);
  }
  await ctx.close();
}

// accent_text dark: states that fill a link with ink must keep a different text colour.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const seen = {};
  const check = async (id, sel, act) => {
    const page = await open(ctx, `link state ${id}`, id);
    const el = page.locator(sel).first();
    if (await el.count()) {
      seen[sel] = true;
      await act(el, page);
      const [c, b] = await el.evaluate((e) => [getComputedStyle(e).color, getComputedStyle(e).backgroundColor]);
      if (c === b) problems.push(`link state ${sel} on ${id}: text and fill are both ${c}`);
    }
    await page.close();
  };
  const hover = (el) => el.hover();
  await check('home', '.hin-chip', hover);
  await check('sold', '.lst-cta', hover);
  await check('search', '.lst-pager [aria-current="page"]', async () => {});
  await check('home', '.hm-skip', async (el, page) => { await page.keyboard.press('Tab'); });
  for (const s of ['.hin-chip', '.lst-cta', '.lst-pager [aria-current="page"]', '.hm-skip']) if (!seen[s]) problems.push(`link state: no ${s} found`);
  await ctx.close();
}

// Realty keeps the listings plugin look: the dealer block rules answer only to data-hin-cars on <html>.
{
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  for (const id of ['pay-full', 'sold']) {
    const page = await open(ctx, `scope ${id}`, id);
    const probe = id === 'pay-full' ? '.lst-pay .lst-pay-title' : '.lst-price';
    const prop = id === 'pay-full' ? 'textTransform' : 'position';
    const read = () => page.locator(probe).first().evaluate((e, p) => getComputedStyle(e)[p], prop);
    const withCars = await page.evaluate(() => document.documentElement.hasAttribute('data-hin-cars'));
    if (!withCars) problems.push(`scope ${id}: no data-hin-cars on a site with cars`);
    const dealer = await read();
    await page.evaluate(() => document.documentElement.removeAttribute('data-hin-cars'));
    const plain = await read();
    if (dealer === plain) problems.push(`scope ${id}: ${probe} ${prop} is ${dealer} with and without data-hin-cars`);
    await page.close();
  }
  await ctx.close();
}

// A realty page on a car site (a car without mileage) must not show a /properties crumb.
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + CAR);
  await page.evaluate(() => document.querySelector('main').insertAdjacentHTML('afterbegin', '<article class="hin-detail"><nav class="hin-crumbs" id="probe"><a href="/properties">All homes</a></nav></article>'));
  if (await page.locator('#probe').isVisible()) problems.push('realty crumb to /properties is visible on a car site');
  await page.close();
}

// In-page links (ISC-1, ISC-3): each targets an existing, filled element that is not its own ancestor;
// without the enquiry form there is no Book a test drive link.
for (const name of ['car-available', 'car-reserved']) {
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + shotPath(name));
  const bad = await page.evaluate(() => {
    const out = [];
    for (const a of document.querySelectorAll('main a[href^="#"]')) {
      const id = a.getAttribute('href').slice(1);
      const t = id && document.getElementById(id);
      if (!t) out.push(`${a.getAttribute('href')} has no target`);
      else if (a.closest('#' + CSS.escape(id))) out.push(`${a.getAttribute('href')} targets its own ancestor`);
      else if (!t.children.length && !t.textContent.trim()) out.push(`${a.getAttribute('href')} targets an empty element`);
    }
    const drive = [...document.querySelectorAll('a')].some((a) => a.textContent.trim() === 'Book a test drive');
    if (drive && !document.getElementById('hin-enquiry-form')) out.push('Book a test drive link without #hin-enquiry-form');
    if (document.querySelector('#hin-enquiry-form:empty')) out.push('empty #hin-enquiry-form');
    return out;
  });
  for (const b of bad) problems.push(`${name}: ${b}`);
  await page.close();
}

// Payment estimate (ISC-4, ISC-5): the car partial asks for full mode, the realty layout does not.
{
  const dispatch = (f) => (readFileSync(new URL(f, import.meta.url), 'utf8').match(/"section-dispatch" dict "Type" "payment_estimate"[^}]*\}/) || [''])[0];
  if (!/"disclosure" "full"/.test(dispatch('../partials/listing-vehicle.html'))) problems.push('car payment_estimate dispatch has no "disclosure" "full"');
  if (/disclosure/.test(dispatch('../layouts/single-listing.html'))) problems.push('realty payment_estimate dispatch has a disclosure');
  for (const name of ['car-available', 'car-reserved']) {
    const html = await (await fetch(BASE + shotPath(name))).text();
    const mortgage = (html.match(/class="[^"]*\blst-pay\b(?![-\w])[^"]*"/g) || []).filter((c) => !/lst-credit/.test(c));
    if (mortgage.length) problems.push(`${name}: a payment estimate that is not the credit example is printed`);
  }
}

// One h1 per page (ISC-6, ISC-7), also on the kit-shaped /terms page.
{
  const paths = ['/', ...seed.pages.filter((p) => !p.home).map((p) => `/${p.slug}`), ...seed.entries.listing.map((e) => `/used-cars/${e.slug}`)];
  for (const p of paths) {
    const html = await (await fetch(BASE + p)).text();
    const n = (html.match(/<h1[\s>]/g) || []).length;
    if (n !== 1) problems.push(`${p}: ${n} h1`);
  }
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/terms');
  if ((await page.locator('h1').first().innerText()) !== 'Terms') problems.push('/terms: h1 is not "Terms"');
  if (await page.locator('.hin-pagetitle + .hm-section--content .hm-content__headline').first().isVisible()) problems.push('/terms: the content headline is still visible under the h1');
  await page.close();
}

// Empty bands (ISC-8, ISC-9), stock count (ISC-10).
{
  const html = await (await fetch(BASE + '/')).text();
  if (html.includes('hin-proof')) problems.push('home: an empty reviews band prints .hin-proof');
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/');
  const shown = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).display);
  if (await page.locator('.hm-section--reviews_band').count() && (await shown('.hm-section--reviews_band')) !== 'none') problems.push('home: empty reviews_band wrapper is displayed');
  await page.evaluate(() => document.querySelector('main').insertAdjacentHTML('beforeend', '<section class="hm-section hm-section--reviews" id="probe-empty"></section>'));
  if ((await shown('#probe-empty')) !== 'none') problems.push('an element-less section is displayed');
  const expected = seed.entries.listing.filter((e) => !['sold', 'let', 'withdrawn'].includes(e.attributes.status)).length;
  const text = await page.locator('main').innerText();
  if (!new RegExp(`\\b${expected} cars? in stock`, "i").test(text)) problems.push(`home: stock pill does not say ${expected} cars in stock`);
  await page.close();
}

// 404 copy (ISC-11): no "home" or "homes" (homepage is fine).
{
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.goto(BASE + '/no-such-page');
  const copy = await page.locator('.hin-error').innerText();
  if (/\bhomes?\b/i.test(copy)) problems.push(`404 copy says home(s): ${copy.replace(/\s+/g, ' ')}`);
  await page.close();
}

await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
console.log('shoot-dealer: OK');
