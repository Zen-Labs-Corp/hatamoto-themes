// Dev only. Shoots the salon pages under every settings set in salon-variants.json.
// Usage: node themes/ikigai/dev/shoot-salon.mjs <base> <outdir>
// Run the site first:
//   DEV_SITE_SEED=themes/ikigai/dev/salon-seed.json scripts/dev-site.sh salon themes/ikigai --serve
//
// For every set it writes the settings into the running site's Postgres, waits until
// the home page shows them, then shoots every seed page at 1440 and 390 (full page,
// <outdir>/<set>/<page>-<w>.png) and asserts: status, no console error, no failed
// asset, no remote request, no horizontal overflow at 390, one h1, no "Keep reading"
// or <time> in the entity/catalogue pages, row and person counts, AA contrast on the
// text the salon pieces add, the Book bar (sticky, last before the footer on phones,
// hidden on desktop, absent when off), and no template error text (the plugin is
// absent in this run). Exit 1 lists every problem. Settings are restored to {} at the end.
//
// DATABASE_URL, if set, picks the database; else the dev site whose log shows the
// <base> port is found under /tmp/hm-theme-site.*.
import { createRequire } from 'node:module';
import { readFileSync, readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const args = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const BASE = (args[0] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const OUT = args[1] || 'build/shots/ikigai-salon';
mkdirSync(OUT, { recursive: true });

const sets = JSON.parse(readFileSync(new URL('./salon-variants.json', import.meta.url), 'utf8'));
const PAGES = JSON.parse(readFileSync(new URL('./salon-seed.json', import.meta.url), 'utf8')).shots;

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

// Text samples for AA (4.5:1; the hero headline is large text, 3:1). The backdrop hero is
// white text on a scrim of rgb(12 10 8 / .6): worst case is the scrim over a white photo.
const SAMPLES = [
  ['body', 'body'], ['.ik-pricelist__meta', 4.5], ['.ik-pricelist__note', 4.5], ['.ik-person__role', 4.5],
  ['.ik-entity__kicker', 4.5], ['.ik-footer a', 4.5], ['.ik-hours__table td', 4.5], ['.hm-prose a', 4.5],
];

async function contrast(page, backdrop) {
  return page.evaluate(({ samples, backdrop }) => {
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
      for (const el of document.querySelectorAll(sel === 'body' ? 'body > main p, main p' : sel)) {
        if (!el.offsetParent || !el.textContent.trim() || el.closest('[aria-hidden="true"]')) continue;
        const s = getComputedStyle(el);
        out.push({ sel, min: min === 'body' ? 4.5 : min, ratio: ratio(over(rgba(s.color), bgOf(el)), bgOf(el)) });
        break;
      }
    }
    if (backdrop) {
      const h = document.querySelector('main > .hm-section--hero:first-child h1');
      if (h) {
        const scrim = over([12, 10, 8, 0.6], [255, 255, 255, 1]);
        out.push({ sel: 'hero h1 on scrim (large text)', min: 3, ratio: ratio(rgba(getComputedStyle(h).color), scrim) });
        const p = document.querySelector('main > .hm-section--hero:first-child p');
        if (p) out.push({ sel: 'hero paragraph on scrim', min: 4.5, ratio: ratio(rgba(getComputedStyle(p).color), scrim) });
      }
    }
    return out;
  }, { samples: SAMPLES, backdrop });
}

async function inspect(page) {
  return page.evaluate(() => {
    const root = document.documentElement;
    const q = (s) => document.querySelectorAll(s).length;
    const book = document.querySelector('.ik-stickybook');
    let bookInfo = null;
    if (book) {
      const main = document.querySelector('main');
      const footer = document.querySelector('footer');
      const foc = [...document.querySelectorAll('a[href], button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])')].filter((e) => e.offsetParent || getComputedStyle(e).position === 'fixed');
      const link = book.querySelector('a') || book;
      bookInfo = {
        position: getComputedStyle(book).position,
        display: getComputedStyle(book).display,
        afterMain: !!(main && main.compareDocumentPosition(book) & Node.DOCUMENT_POSITION_FOLLOWING),
        beforeFooter: !!(footer && footer.compareDocumentPosition(book) & Node.DOCUMENT_POSITION_PRECEDING),
        laterFocusable: foc.filter((e) => e !== link && (link.compareDocumentPosition(e) & Node.DOCUMENT_POSITION_FOLLOWING) && !(footer && footer.contains(e))).length,
      };
    }
    const bad = [...document.querySelectorAll('.ik-entity, .ik-catalogue')];
    return {
      scrollWidth: root.scrollWidth,
      palette: root.dataset.ikPalette,
      h1: q('h1'),
      rows: q('.ik-pricelist__row'),
      people: q('.ik-person'),
      days: Object.fromEntries([...document.querySelectorAll('.ik-person')].map((p) => [p.querySelector('.ik-person__name').textContent.trim(), [...p.querySelectorAll('.ik-days__d')].map((d, i) => (d.classList.contains('is-in') ? i : -1)).filter((i) => i >= 0).join('')])),
      keepReading: bad.some((e) => e.textContent.includes('Keep reading')),
      timeEls: bad.reduce((n, e) => n + e.querySelectorAll('time').length, 0),
      body: document.body.innerText,
      bookInfo,
    };
  });
}

// ---- run -------------------------------------------------------------------------------------

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

try {
  for (const set of sets) {
    const s = set.settings;
    const wantPalette = s.palette || 'none';
    const wantBook = !!s.sticky_book;
    sql(`insert into hatamoto_theme_settings (theme, settings) values ('ikigai', ${lit(JSON.stringify(s))}::jsonb)
         on conflict (theme) do update set settings = excluded.settings, updated_at = now()`);
    const applied = await waitFor(set.name, async () => {
      const h = await html('/');
      return h.includes(`data-ik-palette="${wantPalette}"`) && h.includes('class="ik-stickybook"') === wantBook;
    });
    if (!applied) { fail(set.name, 'settings were not applied within 30 s'); continue; }
    mkdirSync(`${OUT}/${set.name}`, { recursive: true });

    for (const w of [1440, 390]) {
      for (const shot of PAGES) {
        const where = `${set.name} ${shot.name} ${w}`;
        const ctx = await browser.newContext({ viewport: { width: w, height: w === 390 ? 844 : 900 }, javaScriptEnabled: set.js !== false, colorScheme: 'light' });
        const page = await ctx.newPage();
        page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) fail(where, `console: ${m.text()}`); });
        page.on('pageerror', (e) => fail(where, e.message));
        page.on('request', (r) => {
          if (!r.url().startsWith('data:') && new URL(r.url()).host !== new URL(BASE).host) fail(where, `remote request ${r.url()}`);
        });
        page.on('response', (r) => { if (r.status() >= 400 && r.request().resourceType() !== 'document') fail(where, `${r.status()} ${r.url()}`); });
        const resp = await page.goto(BASE + shot.path, { waitUntil: 'networkidle' });
        const wantStatus = shot.status || 200;
        if (!resp || resp.status() !== wantStatus) fail(where, `status ${resp && resp.status()}, want ${wantStatus}`);

        const d = await inspect(page);
        if (w === 390 && d.scrollWidth > 391) fail(where, `horizontal overflow (scrollWidth ${d.scrollWidth})`);
        if (d.h1 !== 1) fail(where, `${d.h1} h1, want 1`);
        if (d.keepReading) fail(where, '"Keep reading" inside .ik-entity/.ik-catalogue');
        if (d.timeEls) fail(where, `${d.timeEls} <time> inside .ik-entity/.ik-catalogue`);
        if (shot.name === 'services' && d.rows < 8) fail(where, `${d.rows} .ik-pricelist__row, want >= 8`);
        if (shot.name === 'team' && d.people !== 6) fail(where, `${d.people} .ik-person, want 6`);
        if (shot.name === 'team') {
          // Mon=0 .. Sun=6: lists, "X to Y" ranges and a range with a bracketed note
          const want = { Priya: '1245', Mia: '123', Sam: '2345', Kit: '134', Elif: '2345', Jo: '145' };
          for (const [who, lit] of Object.entries(want)) if (d.days[who] !== lit) fail(where, `${who} days strip lit "${d.days[who]}", want "${lit}"`);
        }
        if (/template:|executing/.test(d.body)) fail(where, 'template error text in the page (plugin-absent run)');
        for (const c of await contrast(page, s.hero_image === 'backdrop' && shot.name === 'home')) {
          if (c.ratio < c.min) fail(where, `contrast ${c.sel} ${c.ratio.toFixed(2)} < ${c.min}`);
        }
        if (wantBook) {
          const b = d.bookInfo;
          if (!b) fail(where, 'no .ik-stickybook');
          else if (w === 390) {
            if (b.position !== 'sticky') fail(where, `.ik-stickybook position ${b.position}, want sticky`);
            if (!b.afterMain || !b.beforeFooter) fail(where, '.ik-stickybook is not between main and footer');
            if (b.laterFocusable) fail(where, `${b.laterFocusable} focusable element(s) after the Book bar before the footer`);
          } else if (b.display !== 'none') fail(where, `.ik-stickybook display ${b.display} at 1440, want none`);
        } else if (d.bookInfo) fail(where, '.ik-stickybook present while sticky_book is off');

        // scroll down and back so lazy images load before the shot
        if (set.js !== false) {
          await page.evaluate(async () => {
            for (let y = 0; y < document.body.scrollHeight; y += 600) { window.scrollTo(0, y); await new Promise((r) => setTimeout(r, 60)); }
            window.scrollTo(0, 0);
          });
          await page.waitForLoadState('networkidle');
        }
        await page.screenshot({ path: `${OUT}/${set.name}/${shot.name}-${w}.png`, fullPage: true });
        console.log('ok  ', where);
        await ctx.close();
      }
    }
  }
} finally {
  sql(`insert into hatamoto_theme_settings (theme, settings) values ('ikigai', '{}'::jsonb)
       on conflict (theme) do update set settings = excluded.settings, updated_at = now()`);
  await browser.close();
}
if (problems.length) { console.error([...new Set(problems)].join('\n')); process.exit(1); }
console.log('shoot-salon: OK');
