// Dev only. Podcast checks against the podcast site type: every seed page in dark at 1440 and 390, then the CSP,
// keyboard (speed cycle), audio name, no-JS, transcript, gate, guest, season, home, listen and form contrast checks
// (/be-a-guest fields, help text and invalid state, light and dark, 1440 and 390).
// Usage: node themes/kazahana/dev/shoot-podcast.mjs <base> <outdir>
// Run the site first: themes/kazahana/dev/podcast-site.sh --serve
// Fails (exit 1, with a list) on console errors, CSP violations, remote requests, horizontal overflow at 390 and any
// failed check below.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = process.argv[3] || 'build/shots/kazahana-podcast-dark';
mkdirSync(OUT, { recursive: true });
const seed = JSON.parse(readFileSync(new URL('../../../site-types/podcast/seed.json', import.meta.url), 'utf8'));
const origin = new URL(BASE).origin;
const EP = '/episodes/rye-from-field-to-loaf';
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
const fail = (where, msg) => { problems.push(`${where}: ${msg}`); console.log(`FAIL ${where}: ${msg}`); };
const check = (where, cond, msg) => { if (!cond) fail(where, msg); };

async function open(path, where, opts = {}) {
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: 'light', ...opts });
  const page = await ctx.newPage();
  await page.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) fail(where, 'console: ' + m.text().slice(0, 200)); });
  page.on('pageerror', (e) => fail(where, 'page error: ' + e.message.slice(0, 200)));
  page.on('response', (r) => {
    if (r.request().isNavigationRequest() && r.request().frame() === page.mainFrame()) return;
    if (r.status() >= 400) fail(where, `HTTP ${r.status()}: ${r.url()}`);
  });
  page.on('request', (r) => {
    const u = r.url();
    if (u.startsWith('data:') || u.startsWith('blob:') || u.startsWith('about:')) return;
    if (new URL(u).origin !== origin) fail(where, 'remote request: ' + u);
  });
  const resp = await page.goto(BASE + path, { waitUntil: 'load' });
  return { ctx, page, resp };
}

// 1. every seed page, dark, 1440 and 390
for (const shot of seed.shots) {
  for (const w of [1440, 390]) {
    const where = `${shot.name} dark ${w}`;
    const { ctx, page } = await open(shot.path, where, { viewport: { width: w, height: w === 390 ? 844 : 900 }, colorScheme: 'dark' });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${OUT}/${shot.name}-dark-${w}.png`, fullPage: true });
    const csp = await page.evaluate(() => window.__csp);
    if (csp.length) fail(where, 'CSP violation: ' + csp.join(', '));
    if (w === 390) {
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      if (over > 0) fail(where, `horizontal overflow ${over}px`);
    }
    await ctx.close();
  }
}

// 2. CSP header and markup
{
  const { ctx, page, resp } = await open(EP, 'csp');
  const h = resp.headers()['content-security-policy'] || '';
  const script = (h.match(/script-src[^;]*/) || [''])[0];
  check('csp', script && !script.includes("'unsafe-inline'"), `script-src missing or unsafe-inline: ${h}`);
  const html = await resp.text();
  check('csp', !/<script(?![^>]*(?:\ssrc=|type="(?:speculationrules|application\/ld\+json)"))/i.test(html), 'inline executable <script>');
  check('csp', !/\son[a-z]+=/i.test(html), 'on*= attribute');
  await ctx.close();
}

// 3. keyboard
{
  const where = 'keyboard';
  const { ctx, page } = await open(EP, where);
  const bar = page.locator('.kz-pl');
  check(where, await bar.isVisible(), 'control bar not visible with JS');
  const order = await page.evaluate(() => [...document.querySelectorAll('.kz-pl > .kz-pl__btn, .kz-pl__seek')].map((e) => e.getAttribute('data-kz-skip') || (e.hasAttribute('data-kz-play') ? 'play' : e.hasAttribute('data-kz-rate') ? 'rate' : 'seek')).join(','));
  check(where, order === '-15,play,30,rate,seek', 'DOM order: ' + order);
  await page.locator('[data-kz-skip="-15"]').focus();
  const seen = [];
  for (let i = 0; i < 5; i++) {
    seen.push(await page.evaluate(() => { const e = document.activeElement; return e.getAttribute('data-kz-skip') || (e.hasAttribute('data-kz-play') ? 'play' : e.hasAttribute('data-kz-rate') ? 'rate' : e.hasAttribute('data-kz-seek') ? 'seek' : e.tagName); }));
    await page.keyboard.press('Tab');
  }
  check(where, seen.slice(0, 5).join(',') === '-15,play,30,rate,seek', 'Tab order: ' + seen.join(','));
  const outline = await page.evaluate(() => { document.querySelector('[data-kz-skip="30"]').focus(); return parseFloat(getComputedStyle(document.activeElement).outlineWidth); });
  await page.keyboard.press('Shift+Tab'); await page.keyboard.press('Tab');
  const ow = await page.evaluate(() => parseFloat(getComputedStyle(document.activeElement).outlineWidth));
  check(where, ow >= 2, `focus outline ${ow}px (${outline})`);
  await page.locator('[data-kz-skip="30"]').focus();
  await page.keyboard.press('Enter');
  const t1 = await page.evaluate(() => document.querySelector('audio').currentTime);
  check(where, t1 > 0, 'Enter on +30 did not move currentTime (' + t1 + ')');
  await page.locator('[data-kz-skip="-15"]').focus();
  await page.keyboard.press('Enter');
  const t2 = await page.evaluate(() => document.querySelector('audio').currentTime);
  check(where, Math.abs(t2 - Math.max(0, t1 - 15)) < 0.5, `-15 from ${t1} gave ${t2}`);
  await page.locator('[data-kz-rate]').focus();
  const rates = [];
  for (let i = 0; i < 4; i++) {
    await page.keyboard.press('Enter');
    rates.push(await page.evaluate(() => [document.querySelector('audio').playbackRate, document.querySelector('[data-kz-rate-v]').textContent]));
  }
  check(where, JSON.stringify(rates) === JSON.stringify([[1.25, '1.25\u00d7'], [1.5, '1.5\u00d7'], [2, '2\u00d7'], [1, '1\u00d7']]), 'speed cycle: ' + JSON.stringify(rates));
  const title = ((await page.locator('h1').first().textContent()) || '').trim();
  check(where, title && (await page.locator('audio').getAttribute('aria-label')) === title, 'audio has no name or not the episode title');
  await ctx.close();
}

// 4. JavaScript off
{
  const where = 'no-js';
  const { ctx, page } = await open(EP, where, { javaScriptEnabled: false });
  check(where, (await page.locator('audio[controls]').count()) === 1, 'audio[controls] missing');
  check(where, !(await page.locator('.kz-pl').isVisible()), 'control bar visible');
  check(where, (await page.locator('details#transcript').count()) === 1 && !(await page.locator('details#transcript').evaluate((d) => d.open)), 'transcript not folded');
  await page.goto(BASE + '/listen');
  check(where, !(await page.locator('.kz-listen__copy').isVisible()), '/listen copy button visible');
  await ctx.close();
}

// 5. transcript from the hash
{
  const { ctx, page } = await open(EP + '#transcript', 'transcript-hash');
  await page.waitForTimeout(200);
  check('transcript-hash', await page.locator('details#transcript').evaluate((d) => d.open), 'transcript not open');
  const g = await page.locator('.kz-guests a[href^="/guests/"]').count();
  check('episode-guests', g >= 1, 'no guest links');
  await ctx.close();
}

// 6. paid bonus without access
{
  const where = 'bonus';
  const { ctx, page } = await open('/episodes/behind-the-oven-door', where);
  const audio = await page.locator('audio').count();
  const tr = await page.locator('#transcript').count();
  const gate = await page.locator('.kz-gate, .hm-section--members_gate').count();
  if (audio) fail(where, 'gated path not proven on dev site (audio present: EntryAccess not set without the members plugin)');
  if (!(await page.locator('main').count())) fail(where, 'no main landmark');
  check(where, tr === 0, 'transcript present');
  console.log(`info bonus: audio=${audio} transcript=${tr} gate=${gate}`);
  await ctx.close();
}

// 7. guests, seasons, home, listen
{
  const { ctx, page } = await open('/guests/ana-ruiz', 'guest');
  check('guest', (await page.locator('.kz-guest__eps .kz-eprow').count()) >= 2, 'fewer than 2 episodes for the guest');
  await page.goto(BASE + '/episodes?season=2');
  const metas = await page.locator('.kz-eprow .kz-meta').allTextContents();
  check('season', metas.length > 0 && metas.every((m) => /Season 2/.test(m)), 'rows not all Season 2: ' + JSON.stringify(metas));
  check('season', (await page.locator('.kz-seasons .kz-chip[aria-current="page"]').textContent()).trim().replace(/^Season\s*/, '') === '2', 'chip 2 not current');
  await page.goto(BASE + '/');
  check('home', (await page.locator('.kz-hero-ep [data-kz-player]').count()) === 1, 'hero without player');
  check('home', !/behind the oven door/i.test(await page.locator('.kz-hero-ep__title').textContent()), 'hero is the paid bonus');
  check('home', (await page.locator('.kz-eplist .kz-eprow').count()) === 6, 'episode list is not 6 rows');
  check('home', !/No posts yet/.test(await page.locator('body').innerText()), '"No posts yet" printed');
  await ctx.close();
}
{
  const { ctx, page } = await open('/listen', 'listen', { permissions: ['clipboard-read', 'clipboard-write'] });
  check('listen', (await page.locator('.kz-listen__app').count()) === 5, 'not 5 app links');
  check('listen', (await page.locator('.kz-listen__url').textContent()) === origin + '/p/members/podcast.xml', 'shown feed address is not the full address');
  await page.locator('.kz-listen__copy').click();
  const clip = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
  const note = await page.locator('.kz-listen__ok').textContent();
  check('listen', clip === origin + '/p/members/podcast.xml' || /podcast\.xml/.test(note), `clipboard "${clip}", note "${note}"`);
  await ctx.close();
}

// 8. form fields: border 3:1, help text 4.5:1, invalid state, light and dark, 1440 and 390
for (const scheme of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    const where = `form ${scheme} ${w}`;
    const { ctx, page } = await open('/be-a-guest', where, { viewport: { width: w, height: 844 }, colorScheme: scheme });
    const sel = '.hm-form :is(input[type=text]:not([tabindex="-1"]), input[type=email], input[type=tel], textarea, select)';
    const normal = await page.locator(sel).first().evaluate((el) => { const c = getComputedStyle(el).borderTopColor; el.setAttribute('aria-invalid', 'true'); return c; });
    await page.waitForTimeout(400); // the default theme eases border colours
    const r = await page.evaluate((normal) => {
      const parse = (c) => { const m = c.match(/[\d.]+/g).map(Number); if (c.startsWith('color(')) { if (!c.startsWith('color(srgb')) throw new Error('unparsed colour ' + c); return { r: m[0] * 255, g: m[1] * 255, b: m[2] * 255, a: m.length > 3 ? m[3] : 1 }; } return { r: m[0], g: m[1], b: m[2], a: m.length > 3 ? m[3] : 1 }; };
      const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
      const lum = (c) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(c.r) + 0.7152 * f(c.g) + 0.0722 * f(c.b); };
      const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
      const bgOf = (el) => { const chain = []; for (let e = el; e; e = e.parentElement) chain.push(parse(getComputedStyle(e).backgroundColor)); let bg = { r: 255, g: 255, b: 255, a: 1 }; for (const c of chain.reverse()) bg = over(c, bg); return bg; };
      const out = { fields: [], help: [], invalid: [] };
      const fields = [...document.querySelectorAll('.hm-form :is(input[type=text]:not([tabindex="-1"]), input[type=email], input[type=tel], textarea, select)')];
      for (const el of fields.slice(1)) { // the first one is set invalid below
        const cs = getComputedStyle(el), own = bgOf(el), par = bgOf(el.parentElement), bc = over(parse(cs.borderTopColor), par);
        out.fields.push(Math.min(ratio(bc, own), ratio(bc, par)));
      }
      for (const el of document.querySelectorAll('.hm-form__help')) out.help.push(ratio(over(parse(getComputedStyle(el).color), bgOf(el)), bgOf(el)));
      if (fields[0]) {
        const cs = getComputedStyle(fields[0]);
        out.invalid.push(ratio(over(parse(cs.borderTopColor), bgOf(fields[0].parentElement)), bgOf(fields[0])), cs.borderTopColor !== normal);
      }
      out.over = document.documentElement.scrollWidth - document.documentElement.clientWidth;
      return out;
    }, normal);
    check(where, r.fields.length > 0, 'no text fields found');
    check(where, r.fields.every((x) => x >= 3), 'field border contrast ' + r.fields.map((x) => x.toFixed(2)).join(','));
    check(where, r.help.every((x) => x >= 4.5), 'help text contrast ' + r.help.map((x) => x.toFixed(2)).join(','));
    check(where, !r.invalid.length || (r.invalid[0] >= 3 && r.invalid[1]), 'invalid border ' + JSON.stringify(r.invalid));
    check(where, w !== 390 || r.over <= 0, `horizontal overflow ${r.over}px`);
    await ctx.close();
  }
}

await browser.close();
if (problems.length) { console.error(`\n${problems.length} problem(s)`); process.exit(1); }
console.log('ok   shoot-podcast');
