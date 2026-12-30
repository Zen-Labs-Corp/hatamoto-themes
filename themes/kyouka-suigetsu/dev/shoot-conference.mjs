// Dev only. Shoots the conference pages of the kyouka-suigetsu theme and the plugin fixtures
// (dev/conference-fixture.html) injected into them.
// Usage: node themes/kyouka-suigetsu/dev/shoot-conference.mjs <base> <outdir> [--no-js]
// Run the site first, see dev/README.md. Light and dark, 1440 and 390 wide. Fails on console
// errors, requests to another origin, horizontal overflow at 390, a missing injected element,
// more than one h1, a skipped heading level, text printed twice, an indented entity body, a split sessions list, text contrast (header, main, footer) under WCAG AA, a focus stop (all of them) with no visible indicator and a
// my-agenda link without its accessible name, a calendar event page whose content leaves the title column,
// an agenda more than 72 px under its intro, and day or track tabs that are underlined, filled when not
// current, not the segmented control or without the track colour dot. --no-js shoots the plain pages with scripts off.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2);
const NO_JS = args.includes('--no-js');
const [BASE0, OUT = 'build/shots/ks-conf-fx'] = args.filter((a) => !a.startsWith('--'));
const BASE = (BASE0 || 'http://127.0.0.1:8080').replace(/\/$/, '');
const ORIGIN = new URL(BASE).origin;
mkdirSync(OUT, { recursive: true });
const fixture = readFileSync(new URL('./conference-fixture.html', import.meta.url), 'utf8');
const seed = JSON.parse(readFileSync(new URL('../../../site-types/conference/seed.json', import.meta.url), 'utf8'));
// id -> [path, host selector, insert mode, expected element]
const hosts = {
  'agenda-grid': ['/agenda', 'main', 'append', '.hm-section--agenda_grid'],
  'agenda-mine': ['/my-agenda', 'main', 'append', '.hm-section--agenda_grid'],
  'session-meta': ['/sessions/hands-on-accessibility-testing', '.ks-conf-session__head', 'append', '.agenda-session-meta'],
  'speaker-sessions': ['/speakers/cleo-varnham', '.ks-conf-person__bio, .ks-conf-person__head', 'append', 'main section h2'],
  'star-count': ['/', '.ks-header__end', 'prepend', '[data-agenda-count]'],
  'venue-card': ['/venue', 'main', 'append', '.hm-event-calendar_venue-card'],
  cfp: ['/call-for-proposals', 'main', 'append', '.cfp-form'],
  tickets: ['/tickets', 'main', 'append', '.hm-event-tickets_tickets'],
  event: ['/events/lanternfield-conf-2030', '.ks-conf-event', 'append', '.hm-event-tickets_tickets'],
};
const slug = (p) => (p === '/' ? 'home' : p.replace(/^\//, '').replaceAll('/', '_'));
const plain = seed.shots.map((s) => ({ id: slug(s.path), path: s.path }));
const jobs = NO_JS ? plain : [...Object.entries(hosts).map(([id, h]) => ({ id, path: h[0], inject: h })), ...plain];

// WCAG contrast over the visible text of header, main and footer. Runs in the page.
const contrast = () => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 1;
  const cx = cv.getContext('2d', { willReadFrequently: true });
  const rgba = (css) => { cx.clearRect(0, 0, 1, 1); cx.fillStyle = '#000'; cx.fillStyle = css; cx.fillRect(0, 0, 1, 1); const d = cx.getImageData(0, 0, 1, 1).data; return [d[0], d[1], d[2], d[3] / 255]; };
  const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3])).concat(1);
  const lum = (c) => { const [r, g, b] = c.map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const bgOf = (el) => {
    const layers = [];
    for (let e = el; e; e = e.parentElement) { const c = rgba(getComputedStyle(e).backgroundColor); if (c[3] > 0) layers.push(c); if (c[3] >= 0.99) break; }
    let base = rgba(getComputedStyle(document.documentElement).backgroundColor); if (base[3] < 1) base = [255, 255, 255, 1];
    return layers.reduceRight((acc, l) => over(l, acc), base);
  };
  const out = [];
  const seen = new Set();
  for (const root of document.querySelectorAll('header, main, footer')) {
    const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const el = n.parentElement;
      if (!n.textContent.trim() || seen.has(el) || el.closest('script,style,template,noscript,[hidden]')) continue;
      const r = el.getBoundingClientRect();
      const cs = getComputedStyle(el);
      if (!el.getClientRects().length || cs.visibility === 'hidden' || cs.opacity === '0' || r.right <= 0 || r.bottom <= 0 || r.width < 2 || r.height < 2) continue;
      seen.add(el);
      const fg = rgba(cs.color); const bg = bgOf(el);
      const f = over(fg, bg);
      const l1 = lum(f), l2 = lum(bg);
      const ratio = (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
      const px = parseFloat(cs.fontSize); const bold = Number(cs.fontWeight) >= 700;
      const need = px >= 24 || (px >= 18.66 && bold) ? 3 : 4.5;
      if (ratio < need) out.push(`${el.tagName.toLowerCase()}.${String(el.className).split(' ')[0]} "${n.textContent.trim().slice(0, 30)}" ${ratio.toFixed(2)} < ${need}`);
    }
  }
  return out;
};
// Tab through every focusable stop (at most 120); report any with no outline and no box-shadow.
const focusStops = async (page) => {
  const bad = [];
  for (let i = 0; i < 120; i++) {
    await page.keyboard.press('Tab');
    const s = await page.evaluate(() => {
      const e = document.activeElement; if (!e || e === document.body) return null;
      const cs = getComputedStyle(e);
      const outline = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0;
      return { name: `${e.tagName.toLowerCase()} ${(e.textContent || e.getAttribute('aria-label') || '').trim().slice(0, 24)}`, ok: outline || cs.boxShadow !== 'none' };
    });
    if (!s) break;
    if (!s.ok) bad.push(s.name);
  }
  return bad;
};

// Regressions seen in review: text printed twice, a split session list, an indented body, a skipped heading level.
const pageChecks = async (page, path) => {
  const out = [];
  const r = await page.evaluate(() => {
    const txt = (sel) => [...document.querySelectorAll(sel)].map((e) => e.textContent.replace(/\s+/g, ' ').trim()).filter(Boolean);
    const levels = [...document.querySelectorAll('main h1, main h2, main h3, main h4, main h5, main h6')].map((h) => Number(h.tagName[1]));
    const ours = !!document.querySelector('[class*="ks-conf-"], .ks-listing'); // the core entry_list sections have their own levels
    const skip = ours && levels.some((l, i) => i > 0 && l > levels[i - 1] + 1);
    const body = document.querySelector('[class$="__body"] .hm-page-body');
    const first = (sel) => document.querySelector(sel);
    return {
      levels, skip,
      paras: txt('.ks-conf-session__abstract p, .ks-conf-person__bio p, .ks-conf-session__body p, .ks-conf-person__body p'),
      indent: body ? getComputedStyle(body).paddingInlineStart : '0px',
      dayTitles: txt('.ks-conf-day__title'), rows: document.querySelectorAll('.ks-conf-row').length,
      pager: !!first('.hm-pagination, nav[aria-label*="agination"]'),
    };
  });
  if (r.skip) out.push(`heading levels skip: ${r.levels.join(',')}`);
  if (new Set(r.paras).size !== r.paras.length) out.push('a paragraph of the session or speaker text is printed twice');
  if (r.indent !== '0px') out.push(`entity body is indented (${r.indent})`);
  if (path === '/sessions') {
    const want = seed.entries.session.length;
    if (r.rows !== Math.min(want, 100)) out.push(`${r.rows} session rows, seed has ${want}`);
    if (new Set(r.dayTitles).size !== r.dayTitles.length) out.push('a day heading repeats (list split across pages)');
    if (r.pager) out.push('the sessions list is paginated');
  }
  return out;
};

// Layout assertions on the injected fixtures (they need the dev/conference-event.jq seed for the event page).
const fixtureChecks = (page, id) => page.evaluate((id) => {
  const out = [];
  if (id === 'event') {
    const t = document.querySelector('main h1')?.getBoundingClientRect();
    const vw = document.documentElement.clientWidth;
    for (const el of document.querySelectorAll('.ks-conf-event > *')) {
      const r = el.getBoundingClientRect();
      if (t && r.left < t.left - 1) out.push(`event content starts at x=${Math.round(r.left)}, left of the title column (${Math.round(t.left)})`);
      if (t && r.right > vw - t.left + 1) out.push(`event content ends at x=${Math.round(r.right)}, past the column (${Math.round(vw - t.left)})`);
    }
  }
  if (id === 'cfp') {
    // the page title column: the container (76rem) less the 1.5rem the title is padded by
    const vw = document.documentElement.clientWidth;
    const want = Math.max((vw - 76 * 16) / 2, 0) + 24;
    for (const sel of ['.cfp-status', '.cfp-form', '.cfp-answer']) {
      const r = document.querySelector(sel)?.getBoundingClientRect();
      if (r && Math.abs(r.left - want) > 1) out.push(`${sel} starts at x=${Math.round(r.left)}, not in the page column (x=${Math.round(want)})`);
    }
  }
  if (id === 'agenda-grid') {
    const s = document.querySelector('.hm-section--agenda_grid');
    const prev = s.previousElementSibling;
    const nav = s.querySelector('.agenda-nav');
    if (prev && prev.matches('.hm-section--content')) {
      const box = (prev.querySelector('.hm-content') || prev).getBoundingClientRect();
      const gap = nav.getBoundingClientRect().top - box.bottom;
      if (gap > 72) out.push(`${Math.round(gap)}px between the intro and the day tabs (max 72)`);
    } else out.push('agenda fixture not placed after a content section');
    const cur = s.querySelector('.agenda-nav a[aria-current="page"]');
    for (const a of s.querySelectorAll('.agenda-nav a')) {
      const cs = getComputedStyle(a);
      if (cs.textDecorationLine !== 'none') out.push(`tab "${a.textContent}" is underlined`);
      if (a.getAttribute('aria-current') === 'false' && cs.backgroundColor === getComputedStyle(cur).backgroundColor) out.push(`tab "${a.textContent}" (not current) is filled like the current one`);
    }
    for (const ul of s.querySelectorAll('.agenda-nav ul')) if (parseFloat(getComputedStyle(ul).borderTopLeftRadius) < 16) out.push('tab group is not the segmented control (radius)');
    const dot = s.querySelector('.agenda-nav a[style*="#"]');
    if (dot && getComputedStyle(dot, '::before').content === 'none') out.push('track colour dot missing');
  }
  return out;
}, id);

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const problems = [];
let shots = 0;
for (const mode of ['light', 'dark']) {
  for (const w of [1440, 390]) {
    for (const job of jobs) {
      const where = `${job.id} ${mode} ${w}${NO_JS ? ' no-js' : ''}`;
      const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode, javaScriptEnabled: !NO_JS });
      if (mode === 'dark' && !NO_JS) await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
      const page = await ctx.newPage();
      const bad = (m) => problems.push(`${where}: ${m}`);
      page.on('console', (m) => { if (m.type() === 'error' && !/status of 404/.test(m.text())) bad(`console: ${m.text()}`); });
      page.on('pageerror', (e) => bad(e.message));
      await page.route('**/*', (route) => {
        const u = route.request().url();
        if (/^(data|blob|about):/.test(u) || new URL(u).origin === ORIGIN) return route.continue();
        bad(`request to another origin: ${u}`); return route.abort();
      });
      await page.goto(BASE + job.path, { waitUntil: 'load' });
      if (job.inject) {
        const [, sel, insert, expect] = job.inject;
        const found = await page.evaluate(([html, tid, host, insert]) => {
          const t = new DOMParser().parseFromString(html, 'text/html').getElementById(tid);
          const el = document.querySelector(host);
          if (!el) return false;
          el.insertAdjacentHTML(insert === 'append' ? 'beforeend' : 'afterbegin', t.innerHTML);
          return true;
        }, [fixture, job.id, sel, insert]);
        if (!found) bad(`host ${sel} not found`);
        else if (!(await page.locator(expect).count())) bad(`injected ${expect} missing`);
        else for (const c of await fixtureChecks(page, job.id)) bad(c);
        if (job.id === 'star-count' && !(await page.getByRole('link', { name: /My agenda, \d+ sessions/ }).count())) bad('my-agenda link has no accessible name "My agenda, N sessions"');
      }
      const h1 = await page.locator('h1').count();
      if (job.path !== '/no-such-page' && h1 !== 1) bad(`${h1} h1 elements`);
      if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) bad('horizontal overflow');
      if (NO_JS) {
        if (!((await page.locator('main').innerText()).trim().length > 0)) bad('main has no text without JavaScript');
      } else {
        for (const c of await page.evaluate(contrast)) bad(`contrast ${c}`);
        for (const f of await focusStops(page)) bad(`no visible focus on ${f}`);
        if (!job.inject) for (const c of await pageChecks(page, job.path)) bad(c);
      }
      await page.screenshot({ path: `${OUT}/${job.inject ? 'fx-' : ''}${job.id}-${mode}-${w}.png`, fullPage: true });
      shots++;
      await ctx.close();
    }
  }
}
await browser.close();
console.log(`${shots} shots in ${OUT}`);
if (problems.length) { console.error(`${problems.length} problem(s):\n${problems.join('\n')}`); process.exit(1); }
console.log('conference shots ok');
