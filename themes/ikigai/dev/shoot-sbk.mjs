// Dev only. Splices hand-written booking markup (sbk-fixture.html) into the salon dev site's
// pages and checks that the theme styles it, with and without JavaScript.
// Usage: node themes/ikigai/dev/shoot-sbk.mjs <base> <outdir> [--set <name from salon-variants.json>]
// Run the site first:
//   DEV_SITE_SEED=themes/ikigai/dev/salon-seed.json scripts/dev-site.sh salon themes/ikigai --serve
//
// The markup is spliced into the real response in node (so the real CSP and CSS apply and it
// works with JavaScript off). Per case, at 1440 and 390, JS on and off: a PNG
// (<outdir>/<case>-<w>[-nojs].png), no horizontal overflow at 390, no console error.
// Also: keyboard use of the time, details and voucher forms with JS off, the fallback rules that
// hide the theme's own price list, people grid and Book button when plugin output is present,
// and the print view of the voucher. Exit 1 lists every problem. With --set the settings set is
// applied first and settings are restored to {} at the end.
//
// DATABASE_URL, if set, picks the database; else the dev site whose log shows the <base> port
// is found under /tmp/hm-theme-site.*.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const argv = process.argv.slice(2);
const setIdx = argv.indexOf('--set');
const SET = setIdx >= 0 ? argv[setIdx + 1] : '';
const args = argv.filter((a, i) => !a.startsWith('--') && (setIdx < 0 || i !== setIdx + 1));
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/ikigai-sbk';
mkdirSync(OUT, { recursive: true });

const fixture = readFileSync(new URL('./sbk-fixture.html', import.meta.url), 'utf8');
const CASES = [...fixture.matchAll(/<!-- page: (\S+) path=(\S+) -->\n([\s\S]*?)(?=<!-- page: |$)/g)].map((m) => ({ name: m[1], path: m[2], html: m[3].trim() }));
const FALLBACK = { 'services-plugin': 'catalogue', 'team-plugin': 'catalogue', 'service-plugin': 'book' };

// ---- database --------------------------------------------------------------------------------

function psqlBin() {
  const which = spawnSync('sh', ['-c', 'command -v psql'], { encoding: 'utf8' }).stdout.trim();
  if (which) return which;
  const dirs = existsSync('/usr/lib/postgresql') ? readdirSync('/usr/lib/postgresql').sort((a, b) => a.localeCompare(b, undefined, { numeric: true })) : [];
  if (!dirs.length) throw new Error('no psql (add it to PATH)');
  return `/usr/lib/postgresql/${dirs[dirs.length - 1]}/bin/psql`;
}

function connection() {
  if (process.env.DATABASE_URL) return [process.env.DATABASE_URL];
  const port = new URL(BASE).port;
  const sites = readdirSync('/tmp').filter((d) => d.startsWith('hm-theme-site.')).map((d) => `/tmp/${d}`)
    .filter((d) => existsSync(`${d}/pg/postmaster.pid`))
    .sort((a, b) => statSync(`${b}/pg/postmaster.pid`).mtimeMs - statSync(`${a}/pg/postmaster.pid`).mtimeMs);
  const own = sites.find((d) => existsSync(`${d}/server.log`) && readFileSync(`${d}/server.log`, 'utf8').includes(`addr=127.0.0.1:${port}`));
  const dir = own || sites[0];
  if (!dir) throw new Error('no running dev site under /tmp/hm-theme-site.* (set DATABASE_URL)');
  const lines = readFileSync(`${dir}/pg/postmaster.pid`, 'utf8').split('\n');
  return ['-h', lines[4], '-p', lines[3], '-U', 'hatamoto', 'site'];
}

const PSQL = psqlBin();
const CONN = connection();
function sql(q) {
  const r = spawnSync(PSQL, [...CONN, '-qtAX', '-v', 'ON_ERROR_STOP=1', '-c', q], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`psql: ${r.stderr.trim()}`);
  return r.stdout.trim();
}
const lit = (s) => `'${s.replace(/'/g, "''")}'`;

async function html(path = '/') {
  const r = await fetch(BASE + path);
  return r.text();
}

async function waitFor(what, test, ms = 30000) {
  const end = Date.now() + ms;
  for (;;) {
    if (await test()) return true;
    if (Date.now() > end) return false;
    await new Promise((r) => setTimeout(r, 500));
  }
}

// ---- checks ----------------------------------------------------------------------------------

const problems = [];
const fail = (where, msg) => problems.push(`${where}: ${msg}`);

function splice(c, html) {
  const kind = FALLBACK[c.name];
  if (kind === 'catalogue') return html.replace('<div class="ik-wrap ik-catalogue">', (m) => m + c.html);
  if (kind === 'book') return html.replace('<div class="ik-entity__book">', (m) => m + c.html);
  return html.replace(/(<main id="main-content"[^>]*>)[\s\S]*?(<\/main>)/, (_, open, close) =>
    `${open}<h1 class="hm-visually-hidden">${c.name}</h1><section class="hm-section hm-section--sbk_fixture">${c.html}</section>${close}`);
}

async function open(browser, c, w, js) {
  const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, javaScriptEnabled: js, colorScheme: 'light' });
  const page = await ctx.newPage();
  const where = `${c.name} ${w}${js ? '' : ' nojs'}`;
  page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) fail(where, `console: ${m.text()}`); });
  page.on('pageerror', (e) => fail(where, e.message));
  await page.route((u) => u.pathname === c.path, async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const r = await route.fetch();
    await route.fulfill({ response: r, body: splice(c, await r.text()) });
  });
  await page.goto(BASE + c.path, { waitUntil: 'networkidle' });
  return { ctx, page, where };
}

async function tabTo(page, selector, max = 60) {
  for (let i = 0; i < max; i++) {
    if (await page.evaluate((s) => !!document.activeElement?.matches(s), selector)) return true;
    await page.keyboard.press('Tab');
  }
  return page.evaluate((s) => !!document.activeElement?.matches(s), selector);
}

// ---- run -------------------------------------------------------------------------------------

const setSettings = (s) => sql(`insert into hatamoto_theme_settings (theme, settings) values ('ikigai', ${lit(JSON.stringify(s))}::jsonb)
  on conflict (theme) do update set settings = excluded.settings, updated_at = now()`);

if (!CASES.length) { console.error('no cases in sbk-fixture.html'); process.exit(1); }
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

try {
  if (SET) {
    const set = JSON.parse(readFileSync(new URL('./salon-variants.json', import.meta.url), 'utf8')).find((s) => s.name === SET);
    if (!set) throw new Error(`no set ${SET} in salon-variants.json`);
    setSettings(set.settings);
    const want = `data-ik-palette="${set.settings.palette || 'none'}"`;
    if (!(await waitFor(SET, async () => (await html('/')).includes(want)))) throw new Error('settings were not applied within 30 s');
  }

  for (const c of CASES) {
    for (const w of [1440, 390]) {
      for (const js of [true, false]) {
        const { ctx, page, where } = await open(browser, c, w, js);
        const sw = await page.evaluate(() => document.documentElement.scrollWidth);
        if (w === 390 && sw > 391) fail(where, `horizontal overflow (scrollWidth ${sw})`);
        if (!(await page.$('.sbk, .sbk-menu, .sbk-team'))) fail(where, 'fixture was not spliced in');
        await page.screenshot({ path: `${OUT}/${c.name}-${w}${js ? '' : '-nojs'}.png`, fullPage: true });

        const display = (sel) => page.evaluate((s) => { const e = document.querySelector(s); return e ? getComputedStyle(e).display : 'missing'; }, sel);
        if (c.name === 'services-plugin' || c.name === 'team-plugin') {
          const d = await display('.ik-catalogue__own');
          if (d !== 'none') fail(where, `.ik-catalogue__own display ${d}, want none`);
        }
        if (c.name === 'service-plugin') {
          for (const sel of ['.ik-book-fallback', '.ik-facts__price']) {
            const d = await display(sel);
            if (d !== 'none') fail(where, `${sel} display ${d}, want none`);
          }
        }
        console.log('ok  ', where);
        await ctx.close();
      }
    }
  }

  // A4: keyboard, JavaScript off, 1440
  const A4 = [
    ['appointments', [['input[name=start]', 'time']], 'main button[type=submit]'],
    ['details', [['input[name=policy]', 'policy checkbox']], 'main button[type=submit]'],
    ['gift-vouchers', [['input[name=amount]', 'amount radio']], 'main button[type=submit]'],
  ];
  for (const [name, targets, submit] of A4) {
    const c = CASES.find((x) => x.name === name);
    const { ctx, page, where } = await open(browser, c, 1440, false);
    const kb = `${where} keyboard`;
    for (const [sel, what] of targets) {
      if (!(await tabTo(page, sel))) { fail(kb, `Tab never reached the ${what}`); continue; }
      if (name === 'appointments') {
        await page.keyboard.press('Space');
        if (!(await page.$('.sbk-slot:has(input:checked)'))) fail(kb, 'Space did not select the time');
        const ring = await page.evaluate(() => {
          const el = document.activeElement;
          return [el, el.closest('label'), el.closest('.sbk-slot')].filter(Boolean).some((e) => { const s = getComputedStyle(e); return s.outlineStyle !== 'none' && parseFloat(s.outlineWidth) > 0; });
        });
        if (!ring) fail(kb, 'focused time shows no outline');
      }
    }
    if (!(await tabTo(page, submit))) fail(kb, 'Tab never reached the submit button');
    await ctx.close();
  }

  // print view of the voucher
  {
    const c = CASES.find((x) => x.name === 'voucher');
    const { ctx, page, where } = await open(browser, c, 1440, true);
    await page.emulateMedia({ media: 'print' });
    const r = await page.evaluate(() => {
      const shown = (s) => { const e = document.querySelector(s); if (!e) return false; const cs = getComputedStyle(e); return cs.display !== 'none' && cs.visibility !== 'hidden'; };
      return { header: shown('.ik-header'), footer: shown('.ik-footer'), code: shown('.sbk-voucher__code') };
    });
    if (r.header) fail(`${where} print`, '.ik-header is visible in print');
    if (r.footer) fail(`${where} print`, '.ik-footer is visible in print');
    if (!r.code) fail(`${where} print`, '.sbk-voucher__code is not visible in print');
    await page.screenshot({ path: `${OUT}/voucher-print.png`, fullPage: true });
    await ctx.close();
  }
} finally {
  if (SET) setSettings({});
  await browser.close();
}
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
console.log('shoot-sbk: OK');
