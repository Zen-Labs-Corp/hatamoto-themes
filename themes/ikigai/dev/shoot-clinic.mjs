// Dev only. Shoots the clinic seed pages and the plugin-markup fixture under every settings set
// in clinic-variants.json.
// Usage: node themes/ikigai/dev/shoot-clinic.mjs <base> <outdir>
// Run the site first:
//   DEV_SITE_SEED=site-types/clinic/seed.json scripts/dev-site.sh clinic themes/ikigai --serve
//
// For every set it writes the settings into the running site's Postgres, waits until the pages
// show them, then shoots every seed page and every case of clinic-fixture.html at 1440 and 390
// (full page, <outdir>/<set>/<name>-<w>[-nojs].png). A fixture case is spliced into <main> of
// the page at its path (the case condition-book into the Book slot of the condition page).
// Asserts: status (404 only for not-found; fixture paths may be 404 without the plugins), no
// console error, no failed asset, no remote request, no horizontal overflow at 390, one h1, no
// template error text, AA contrast on the text the clinic pieces add, and the Important notice:
// present on /contact, /appointments*, /my-appointment and /intake* when notice_text is set,
// absent everywhere else and everywhere when it is empty. Exit 1 lists every problem. Settings
// are restored to {} at the end.
//
// DATABASE_URL, if set, picks the database; else the dev site whose log shows the
// <base> port is found under /tmp/hm-theme-site.*.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/ikigai-clinic-v';
mkdirSync(OUT, { recursive: true });

const sets = JSON.parse(readFileSync(new URL('./clinic-variants.json', import.meta.url), 'utf8'));
const PAGES = JSON.parse(readFileSync(new URL('../../../site-types/clinic/seed.json', import.meta.url), 'utf8')).shots;
const fixture = readFileSync(new URL('./clinic-fixture.html', import.meta.url), 'utf8');
const CASES = [...fixture.matchAll(/<!-- page: (\S+) path=(\S+) -->\n([\s\S]*?)(?=<!-- page: |$)/g)].map((m) => ({ name: m[1], path: m[2], html: m[3].trim(), fixture: true }));
const ALL = [...PAGES.map((p) => ({ ...p, fixture: false })), ...CASES];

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

// Text samples for AA (4.5:1): the first visible element that matches each selector (every match for the EVERY selectors).
const EVERY = new Set(['p.pti-notice', 'div.pti-notice[role="alert"] a']); // all matches, not just the first
const SAMPLES = [
  ['body', 'body'], ['.ik-notice__text', 4.5], ['.ik-cred', 4.5], ['.ik-cred__link', 4.5], ['.ik-urgent', 4.5],
  ['.ik-topic__text', 4.5], ['.hm-entry-list__excerpt', 4.5], ['.pti-progress', 4.5], ['.pti-steps li', 4.5],
  ['p.pti-notice', 4.5], ['div.pti-notice[role="alert"] a', 4.5], ['.sbk-meta', 4.5], ['.sbk-video', 4.5], ['.hm-content td', 4.5],
];

async function contrast(page) {
  return page.evaluate(({ samples, every }) => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    const rgba = (c) => {
      ctx.clearRect(0, 0, 1, 1); ctx.fillStyle = '#000'; ctx.fillStyle = c; ctx.fillRect(0, 0, 1, 1);
      const d = ctx.getImageData(0, 0, 1, 1).data;
      return [d[0], d[1], d[2], d[3] / 255];
    };
    const over = (top, under) => [0, 1, 2].map((i) => top[i] * top[3] + under[i] * (1 - top[3])).concat(1);
    const lin = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; };
    const lum = ([r, g, b]) => 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
    const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };
    const bgOf = (el) => {
      const layers = [];
      for (let e = el; e; e = e.parentElement) {
        const c = rgba(getComputedStyle(e).backgroundColor);
        if (c[3] > 0) layers.push(c);
        if (c[3] === 1) break;
      }
      return layers.reduceRight((under, top) => over(top, under), [255, 255, 255, 1]);
    };
    const out = [];
    for (const [sel, min] of samples) {
      for (const el of document.querySelectorAll(sel === 'body' ? 'main p' : sel)) {
        if (!el.offsetParent || !el.textContent.trim() || el.closest('[aria-hidden="true"]')) continue;
        const s = getComputedStyle(el);
        out.push({ sel, min: min === 'body' ? 4.5 : min, ratio: ratio(over(rgba(s.color), bgOf(el)), bgOf(el)) });
        if (!every.includes(sel)) break;
      }
    }
    return out;
  }, { samples: SAMPLES, every: [...EVERY] });
}

const inspect = (page) => page.evaluate(() => ({
  scrollWidth: document.documentElement.scrollWidth,
  tableRight: Math.max(0, ...[...document.querySelectorAll('main table')].map((t) => t.getBoundingClientRect().right)), // a clipped table does not widen the page
  h1: document.querySelectorAll('h1').length,
  notices: document.querySelectorAll('.ik-notice').length,
  noticeAfterMain: (() => { const n = document.querySelector('.ik-notice'); const m = document.querySelector('main'); return !n || !!(m && m.compareDocumentPosition(n) & Node.DOCUMENT_POSITION_FOLLOWING); })(),
  body: document.body.innerText,
}));

// The pages the Important notice belongs on (A5)
const wantsNotice = (p) => p === '/contact' || p === '/my-appointment' || p === '/appointments' || p.startsWith('/appointments/') || p === '/intake' || p.startsWith('/intake/');

function splice(c, html) {
  if (c.name === 'condition-book') return html.replace('<div class="ik-entity__book">', (m) => m + c.html);
  return html.replace(/(<main id="main-content"[^>]*>)[\s\S]*?(<\/main>)/, (_, open, close) =>
    `${open}<h1 class="hm-visually-hidden">${c.name}</h1><section class="hm-section hm-section--clinic_fixture">${c.html}</section>${close}`);
}

// ---- run -------------------------------------------------------------------------------------

if (!CASES.length) { console.error('no cases in clinic-fixture.html'); process.exit(1); }
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
const setSettings = (s) => sql(`insert into hatamoto_theme_settings (theme, settings) values ('ikigai', ${lit(JSON.stringify(s))}::jsonb)
  on conflict (theme) do update set settings = excluded.settings, updated_at = now()`);

try {
  for (const set of sets) {
    const s = set.settings;
    const wantNotice = !!s.notice_text;
    setSettings(s);
    const applied = await waitFor(set.name, async () => {
      const h = await html('/');
      return h.includes(`data-ik-text="${s.text_size || 'normal'}"`) && h.includes(`data-ik-mode="${s.color_mode || 'light'}"`)
        && (await html('/contact')).includes('class="ik-notice"') === wantNotice;
    });
    if (!applied) { fail(set.name, 'settings were not applied within 30 s'); continue; }
    mkdirSync(`${OUT}/${set.name}`, { recursive: true });
    const js = set.js !== false;

    for (const w of [1440, 390]) {
      for (const c of ALL) {
        const where = `${set.name} ${c.name} ${w}${js ? '' : ' nojs'}`;
        const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, javaScriptEnabled: js, colorScheme: 'light' });
        const page = await ctx.newPage();
        page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) fail(where, `console: ${m.text()}`); });
        page.on('pageerror', (e) => fail(where, e.message));
        page.on('request', (r) => {
          if (!r.url().startsWith('data:') && new URL(r.url()).host !== new URL(BASE).host) fail(where, `remote request ${r.url()}`);
        });
        page.on('response', (r) => { if (r.status() >= 400 && r.request().resourceType() !== 'document') fail(where, `${r.status()} ${r.url()}`); });
        if (c.fixture) {
          await page.route((u) => u.pathname === c.path, async (route) => {
            if (route.request().resourceType() !== 'document') return route.continue();
            const r = await route.fetch();
            await route.fulfill({ response: r, body: splice(c, await r.text()) });
          });
        }
        const resp = await page.goto(BASE + c.path, { waitUntil: 'networkidle' });
        const got = resp && resp.status();
        if (c.fixture) { if (got !== 200 && got !== 404) fail(where, `status ${got}`); }
        else if (got !== (c.status || 200)) fail(where, `status ${got}, want ${c.status || 200}`);

        const d = await inspect(page);
        if (w === 390 && d.scrollWidth > 391) fail(where, `horizontal overflow (scrollWidth ${d.scrollWidth})`);
        if (w === 390 && d.tableRight > 391) fail(where, `table runs past the viewport (right edge ${Math.round(d.tableRight)})`);
        if (d.h1 !== 1) fail(where, `${d.h1} h1, want 1`);
        if (/template:|executing/.test(d.body)) fail(where, 'template error text in the page');
        const want = wantNotice && wantsNotice(c.path) ? 1 : 0;
        if (d.notices !== want) fail(where, `${d.notices} .ik-notice, want ${want}`);
        if (!d.noticeAfterMain) fail(where, '.ik-notice is not after <main>');
        for (const k of await contrast(page)) {
          if (k.ratio < k.min) fail(where, `contrast ${k.sel} ${k.ratio.toFixed(2)} < ${k.min}`);
        }
        if (js) {
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
            window.scrollTo(0, 0);
          });
          await page.waitForLoadState('networkidle');
        }
        await page.screenshot({ path: `${OUT}/${set.name}/${c.name}-${w}${js ? '' : '-nojs'}.png`, fullPage: true });
        console.log('ok  ', where);
        await ctx.close();
      }
    }
  }
} finally {
  setSettings({});
  await browser.close();
}
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
console.log('shoot-clinic: OK');
