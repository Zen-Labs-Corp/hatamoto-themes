// Dev only. Tests for the 1.2.2 fixes (Free / Paid / Members tags, home order,
// signed-in header), re-pinned to the 1.3 markup (nameplate header, post rows,
// lead / Most read / list / rail home).
// Static, no server: node themes/kazahana/dev/test-qa-fixes-2.mjs [l22 l23 l24 l25 l210 l30 l31 l32 l33 l34]
// Rendered: run scripts/dev-site.sh publisher themes/kazahana --serve, then
//   node themes/kazahana/dev/test-qa-fixes-2.mjs [names] --base http://127.0.0.1:PORT
// The header swap is tested against a stubbed /p/members/session: the served
// page is rewritten to carry the session hook and script (the dev seed has
// members_session off, as the dev site has no members plugin).
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const T = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const args = process.argv.slice(2);
const bi = args.indexOf('--base');
const BASE = bi >= 0 ? (args.splice(bi, 2)[1] || '').replace(/\/$/, '') : '';
if (bi >= 0 && !BASE) { console.error('usage: test-qa-fixes-2.mjs [names] [--base http://127.0.0.1:PORT]'); process.exit(2); }
const want = args.length ? args : ['l22', 'l23', 'l24', 'l25', 'l210', 'l30', 'l31', 'l32', 'l33', 'l34'];
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const define = (src, name) => (src.match(new RegExp('\\{\\{define "' + name + '"\\}\\}[\\s\\S]*?\\{\\{end\\}\\}(?=\\n\\{\\{/\\*|\\n\\{\\{define|\\n*$)')) || [''])[0];

const checks = {
  l22() {
    const k = T('partials/kazahana.html'), acc = define(k, 'kz-access'), s = T('layouts/single.html'), h = T('layouts/home.html');
    ok(/\.Free[^}]*\}\}<span class="kz-tag kz-tag--free">Free<\/span>/.test(acc), 'l22: kz-access has no Free tag guarded by .Free');
    ok(/and \.Free \(or \(eq \$l ""\) \(eq \$l "public"\)\)/.test(acc), 'l22: Free is not limited to absent or public access');
    ok(/else if ne \$t "<nil>"\}\}\{\{\$l = "\?"/.test(acc) && !/\{\{with \.access\}\}/.test(acc), 'l22: a non-map access value can still show Free');
    ok(/eq \$l "members"\}\}<span class="kz-tag kz-tag--mem"/.test(acc) && /eq \$t "string"\}\}\{\{\$l = or \$a "\?"/.test(acc), 'l22: a bare string access is not mapped to its tag');
    ok(/map\[string\]interface \{\}"\}\}\{\{\$l = "\?"\}\}\{\{with \$a\.level\}\}/.test(acc) && /map\[string\]interface \{\}"\}\}\{\{\$l = "\?"\}\}\{\{with \$a\.level\}\}/.test(s), 'l22: a map without a usable level can still show Free');
    ok(/\{\{\$acc := or \(eq \$l "paid"\)[^}]*\(and \$free \(or \(eq \$l ""\) \(eq \$l "public"\)\)\)\}\}\{\{if or \$e\.Categories \$acc\}\}/.test(s), 'l22: single.html eyebrow opens without a tag or category');
    ok(/"Free" \$free/.test(s) && /\$free := eq \$e\.Schema "post"/.test(s), 'l22: single.html does not pass Free for Schema "post"');
    const lead = (h.match(/<article class="kz-lead[\s\S]*?<\/article>/) || [''])[0], call = (lead.match(/template "kz-access"[^}]*\}\}/) || [''])[0];
    ok(call && !/Free/.test(call), 'l22: the lead call is missing or carries Free');
    ok(/\{\{template "kz-row" dict "Item" \$it/.test(h) && /template "kz-card" dict "Item" \$p/.test(h), 'l22: home rows and Most read do not go through kz-row and kz-card (which pass Free)');
  },
  l23() {
    const k = T('partials/kazahana.html');
    const call = 'template "kz-access" dict "A" $it.Attrs "Free" (eq $it.Schema "post")';
    const card = define(k, 'kz-card'), row = define(k, 'kz-row');
    ok(card.includes(call), 'l23: kz-card has no kz-access call with Free');
    ok(/<p class="kz-meta">\{\{template "kz-access"/.test(card), 'l23: kz-card tag is not first in the meta line');
    ok(row.includes(call), 'l23: kz-row has no kz-access call with Free');
    ok(/<p class="kz-meta">\{\{template "kz-access"/.test(row), 'l23: kz-row tag is not first in the meta line');
    ok(!/kz-row__date/.test(row) && !/kz-row__date/.test(T('assets/css/kazahana.css')), 'l23: the date column is back');
  },
  l24() {
    const h = T('partials/header.html'), sc = T('partials/scripts.html'), js = T('assets/js/kazahana-session.js'), th = JSON.parse(T('theme.json'));
    const cond = 'and .Settings.members_links .Settings.members_session';
    ok((h.match(/data-kz-session=/g) || []).length === 1 && h.includes(`{{if ${cond}}} data-kz-session="/p/members/session"{{end}}`), 'l24: data-kz-session is not rendered once, under members_links and members_session');
    for (const a of ['data-kz-signin', 'data-kz-reader-label', 'data-kz-reader']) ok(new RegExp(a + '[ >]').test(h), `l24: header lacks ${a}`);
    ok(!/data-hm-/.test(h.replace(/data-hm-theme-toggle/g, '')), 'l24: header invents a data-hm-* attribute');
    ok(sc.includes(`{{if ${cond}}}<script src="/theme/assets/js/kazahana-session.js" defer></script>`), 'l24: scripts.html does not load the session script under the same condition');
    ok(th.settings_schema?.properties?.members_session?.type === 'boolean' && th.settings_schema.properties.members_session.default === true, 'l24: members_session is not a boolean defaulting to true');
    const si = th.settings_schema?.properties?.show_intro;
    ok(th.settings_schema?.properties?.most_read?.default === 'views' && th.settings_schema.properties.most_read.enum.join() === 'views,start_here,off', 'l24: most_read is not an enum views/start_here/off defaulting to views');
    ok(th.menus?.start?.title === 'Start here', 'l24: the start menu location is not declared');
    ok(si?.default === true && !/latest notes|above the newest post/i.test(si.description) && /below the front page stories/.test(si.description), 'l24: show_intro description is out of date');
    ok(!!th.settings_schema?.properties?.members_links, 'l24: members_links is gone');
    ok(/Array\.from\(name\)\.slice\(0, 60\)/.test(js) && !/\.slice\(0, 60\)/.test(js.replace('Array.from(name).slice(0, 60)', '')), 'l24: the name is cut with slice on a string, not Array.from');
    ok(/setAttribute\('aria-label', 'Account \(' \+ name \+ '\)'\)/.test(js), 'l24: the desktop link has no aria-label "Account (name)"');
    ok(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write|eval\(/.test(js), 'l24: the session script writes markup');
    ok(js.includes('textContent') && !/<script|onerror|\bon\w+=/.test(js), 'l24: the session script does not use textContent');
    ok(!/https?:\/\//.test(js.replace(/\/\*[\s\S]*?\*\//g, '')), 'l24: the session script names a remote host');
  },
  l25() {
    const c = T('assets/css/kazahana.css'), r = (c.match(/\n\.kz-signin \{[^}]*\}/) || [''])[0];
    const sg = (r.match(/\.kz-signin \{[^}]*\}/) || [''])[0];
    ok(/flex: none/.test(sg) && /[^-]inline-size: 8rem/.test(sg) && !/(min|max)-inline-size/.test(sg), 'l25: .kz-signin is not flex:none with a fixed inline-size 8rem and no min/max');
  },
  l210() {
    const h = T('layouts/home.html');
    const lead = h.indexOf('<article class="kz-lead'), pop = h.indexOf('<section class="kz-pop"'), band = h.indexOf('<div class="kz-band">'), intro = h.indexOf('"H1" false');
    const grid = h.indexOf('<div class="kz-home-grid">'), body = h.indexOf('{{template "page-body" .}}', h.indexOf('</aside>'));
    ok(lead > 0 && pop > lead, 'l210: Most read is not after the lead');
    ok(band > pop && intro > band && body > intro && grid > pop && grid < band, 'l210: order is not lead < Most read < list (band) < rail (intro) < page-body');
    ok(/\{\{if and \$band \(eq \$k 3\)\}\}/.test(h) && /\{\{\$band := not \.Blocks\}\}/.test(h), 'l210: kz-band is not limited to a page without blocks, after the third row');
    ok(/\{\{if or \.Blocks \(and \.Body \(not \.Settings\.show_intro\)\)\}\}\{\{template "page-body" \.\}\}/.test(h.slice(body - 120, body + 40)), 'l210: with posts, page text is dropped when show_intro is off and there are no blocks');
    ok(/builder sections on the Home page[^\n]*after the lead story/i.test(T('CHANGELOG.md').split('## 1.2.1')[0]), 'l210: the 1.2.2 CHANGELOG does not say builder sections render after the lead story');
    ok(/\$leadH1 := and \(not \$hero\) \(gt \$n 0\)/.test(h), 'l210: leadH1 depends on something else than hero and posts');
    const top = h.slice(h.indexOf('{{if $top}}'), h.indexOf('{{if $items}}'));
    ok(/"H1" true/.test(top) && /kz-sr/.test(top), 'l210: the no-posts branch lost its intro h1 or kz-sr h1');
  },
  // 1.3.0 review fixes: layout that the short dev menu hid; the rendered half is in rendered().
  l31() {
    const css = T('assets/css/kazahana.css');
    ok(/\.kz-np__nav-in \{[^}]*flex-wrap: wrap/.test(css) && /\.kz-np__nav ul \{[^}]*flex-wrap: wrap/.test(css), 'l31: the desktop menu row cannot wrap');
    ok(!/:is\(figure, table, \.hm-gallery\) \{[^}]*inline-size: auto/.test(css), 'l31: inline-size: auto on a selector that includes table beats the table width');
    ok(/\n  \.kz-chip, [^{\n]*\{[^}]*display: inline-flex; align-items: center; box-sizing: border-box; min-block-size: 44px/.test(css), 'l31: the phone chip rule is not border-box and centred, so its padding adds to the 44px');
    ok(/\n  \.kz-more \{[^}]*box-sizing: border-box; min-block-size: 44px/.test(css), 'l31: the phone more-link rule is not border-box, so its padding adds to the 44px');
  },
  l32() {
    const k = T('partials/kazahana.html'), h = T('layouts/home.html'), sub = define(k, 'kz-sub-title');
    ok(/members_links/.test(sub) && /HeaderCTA/.test(sub) && /as they are published/.test(sub), 'l32: kz-sub-title does not follow the kz-sub target');
    ok(!/Get new posts by email/.test(h) && (h.match(/template "kz-sub-title"/g) || []).length === 2, 'l32: home.html words the subscribe band itself');
  },
  l33() {
    const h = T('layouts/home.html'), sg = T('layouts/single.html'), ep = T('layouts/single-episode.html');
    ok(/\{\{if eq \$mr "off"\}\}<h2 class="kz-sr">/.test(h), 'l33: home.html has no heading for the list when most_read is off (h1 jumps to h3)');
    ok(!/index \(split \.Name " "\) 0/.test(sg) && /All posts by \{\{\.Name\}\}/.test(sg), 'l33: the author button cuts the name to its first word');
    ok(/\{\{if eq \$e\.Schema "post"\}\}<nav class="kz-mbar"/.test(sg), 'l33: the phone action bar is not limited to posts');
    ok(!/<figure class="kz-player">/.test(ep) && !/figcaption/.test(ep) && /\{\{else\}\}\{\{with \$e\.Image\}\}<img class="kz-ep-art"/.test(ep), 'l33: an episode without audio drops its image, or the player figure has a misplaced figcaption');
  },
  // 1.3.0 visual fixes (end-of-post card, order, phone Most read, subscribe hairline, episode player, archive search, author button, dark links); the rendered half is in rendered().
  l34() {
    const sg = T('layouts/single.html');
    const end = sg.indexOf('<aside class="kz-end"'), pn = sg.indexOf('<nav class="kz-pn"'), au = sg.indexOf('<aside class="kz-author"'), cm = sg.indexOf('{{template "kz-comments" .}}');
    ok(end > 0 && /\{\{if \$post\}\}<aside class="kz-end"/.test(sg) && /template "kz-sub-title" dict "Root" \$/.test(sg.slice(end, end + 300)) && /template "kz-sub" dict "Root" \$/.test(sg.slice(end, end + 600)), 'l34: single.html has no end-of-post subscribe card on posts using kz-sub-title and kz-sub');
    ok(!/\.kz-pop ol \{[^}]*overflow-x/.test(T('assets/css/kazahana.css')), 'l34: Most read is still a scroller');
    ok(/members_pricing \{[^}]*grid-row: 1 \/ span 6;[^}]*border-block-start: 0/.test(T('assets/css/publisher.css')), 'l34: the pricing column in the two-column grid keeps the section rule');
    ok(!/\.kz-player \{[^}]*margin-inline: calc\(-1/.test(T('assets/css/publisher.css')), 'l34: the phone audio box bleeds past the text margins');
    const ar = T('layouts/archive.html');
    ok(/template "kz-search"/.test(ar) && ar.indexOf('template "kz-search"') > ar.indexOf('template "kz-pagehead"') && ar.indexOf('template "kz-search"') < ar.indexOf('template "kz-filter"'), 'l34: archive.html has no search field between the page head and the topic chips');
    const sub = define(T('partials/kazahana.html'), 'kz-sub'), aul = T('layouts/author.html');
    ok(/\$mail := \.Root\.Settings\.members_links/.test(sub) && /\$mail = true/.test(sub) && /\{\{if and \$mail \.Mail\}\}\{\{\$l = \.Mail\}\}/.test(sub), 'l34: kz-sub does not use its Mail wording only when the target is email');
    ok(/"Mail" \(printf "Get %s's posts by email" \$first\)/.test(aul) && /eq \$first "The"/.test(aul) && /\(not \$first\)/.test(aul), 'l34: the author button wording does not guard an empty name or a leading The');
    const css = T('assets/css/kazahana.css');
    ok((css.match(/--kz-link: var\(--kz-primary-text\);/g) || []).length === 2 && /--kz-link: var\(--hm-text\)/.test(css) && /\.kz-prose a:not\(\.hm-fn-back\) \{ color: var\(--kz-link\); \}/.test(css), 'l34: inline body links do not take the accent in both dark blocks');
    ok(pn > end && au > pn && cm > au, 'l34: the post order is not subscribe card < prev/next < author < comments');
  },
  l30() {
    const js = T('assets/js/kazahana-notes.js'), sc = T('partials/scripts.html');
    ok(!/innerHTML|insertAdjacentHTML|outerHTML|document\.write|eval\(/.test(js), 'l30: the notes script writes markup');
    ok(!/https?:\/\//.test(js.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '')), 'l30: the notes script names a remote host');
    ok(/prose\.contains\(li\)/.test(js) && /getElementById/.test(js), 'l30: the notes script does not skip notes outside the prose');
    ok(!/<script(?![^>]*\ssrc=)/.test(sc) && !/\bon\w+=/.test(sc), 'l30: scripts.html has an inline script');
    ok(/kazahana-notes\.js" defer/.test(sc), 'l30: scripts.html does not load the notes script');
  },
};
for (const n of want) { if (!checks[n]) { console.error('unknown check ' + n); process.exit(2); } checks[n](); }

if (BASE) await rendered();

async function rendered() {
  const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const FREE = '/blog/why-green-coffee-prices-moved-again', PAID = '/blog/what-a-15-kg-roaster-really-costs-to-run';
  const ctxOpts = (width, extra = {}) => ({ viewport: { width, height: 900 }, ...extra });
  const open = async (ctx, path, waitUntil = 'networkidle') => {
    const page = await ctx.newPage();
    const errs = [];
    page.on('pageerror', (e) => errs.push(String(e)));
    page.on('console', (m) => { if (m.type() === 'error' && !m.text().startsWith('Failed to load resource')) errs.push(m.text()); });
    await page.goto(BASE + path, { waitUntil });
    page.errs = errs;
    return page;
  };
  const withCsp = (ctx) => ctx.addInitScript(() => {
    window.__csp = [];
    document.addEventListener('securitypolicyviolation', (e) => window.__csp.push(`${e.violatedDirective} ${e.blockedURI}`));
  });

  // Tags, order, headings, overflow.
  for (const width of [1440, 390]) {
    const ctx = await browser.newContext(ctxOpts(width));
    const w = `@${width}: `;
    for (const p of ['/', '/blog', '/category/markets', '/search?q=roast', FREE, PAID]) {
      const page = await open(ctx, p);
      ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${w}${p} overflows horizontally`);
      ok(!page.errs.length, `${w}${p} errors: ${page.errs.join(' | ')}`);
      if (width === 1440) {
        if (p === FREE) {
          const t = await page.$eval('.kz-post-hd .kz-tag--free', (e) => e.textContent.trim()).catch(() => '');
          ok(t === 'Free', `${p}: no Free tag in the post header (${t})`);
        }
        if (p === PAID) ok(!!(await page.$('.kz-post-hd .kz-tag--paid')), `${p}: no Paid tag in the post header`);
        if (p === '/') {
          const r = await page.evaluate(() => {
            const q = (s) => document.querySelector(s), before = (a, b) => !!(a && b && a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
            return {
              leadFree: !!q('.kz-lead .kz-tag--free'),
              rows: [...document.querySelectorAll('.kz-home-list .kz-row')].map((r) => r.querySelectorAll('.kz-tag').length),
              rowsBeforeBand: [...document.querySelectorAll('.kz-home-list > *')].findIndex((e) => e.classList.contains('kz-band')) - [...document.querySelectorAll('.kz-home-list > .kz-tabs')].length,
              order: before(q('.kz-lead'), q('.kz-pop')) && before(q('.kz-pop'), q('.kz-band')) && before(q('.kz-band'), q('.kz-intro')),
              h1: document.querySelectorAll('h1').length, h1lead: !!q('h1.kz-lead__title'), introH2: !!q('.kz-intro h2.kz-intro__title'),
            };
          });
          ok(!r.leadFree, '/: the lead story carries a Free tag');
          ok(r.rows.length > 0 && r.rows.every((n) => n === 1), '/: a section row has no tag or more than one: ' + r.rows);
          ok(r.order, '/: order is not lead < Most read < band < intro');
          ok(r.rowsBeforeBand === 3, '/: the band is not after the third row: ' + r.rowsBeforeBand);
          ok(r.h1 === 1 && r.h1lead && r.introH2, `/: h1 count ${r.h1}, lead h1 ${r.h1lead}, intro h2 ${r.introH2}`);
        }
        if (p === '/blog') {
          const tag = await page.evaluate(() => {
            const o = {};
            for (const s of ['what-a-15-kg-roaster-really-costs-to-run', '2027-roaster-margins-report', 'members-letter-this-quarters-cupping-notes', 'why-green-coffee-prices-moved-again']) {
              const row = document.querySelector(`a[href$="/${s}"]`)?.closest('.kz-row');
              o[s] = row ? [...row.querySelectorAll('.kz-tag')].map((t) => t.className.replace('kz-tag ', '')) : null;
            }
            return o;
          });
          const exp = { 'what-a-15-kg-roaster-really-costs-to-run': 'kz-tag--paid', '2027-roaster-margins-report': 'kz-tag--paid', 'members-letter-this-quarters-cupping-notes': 'kz-tag--mem', 'why-green-coffee-prices-moved-again': 'kz-tag--free' };
          for (const [s, c] of Object.entries(exp)) ok(tag[s]?.length === 1 && tag[s][0] === c, `/blog: row ${s} has ${JSON.stringify(tag[s])}, want ${c}`);
        }
      }
      await page.close();
    }
    if (width === 1440) {
      const about = await open(ctx, '/about');
      ok(!(await about.$('.kz-tag')), '/about shows a tag');
      await about.close();
    }
    await ctx.close();
  }

  // Header default: signed-out markup, no hook, no session request.
  {
    const ctx = await browser.newContext(ctxOpts(1440));
    let hit = false;
    await ctx.route('**/p/members/session', (r) => { hit = true; r.abort(); });
    const page = await open(ctx, '/');
    const r = await page.evaluate(() => ({
      si: document.querySelector('.kz-signin')?.textContent.trim(), href: document.querySelector('.kz-signin')?.getAttribute('href'),
      chips: [...document.querySelectorAll('[data-kz-reader] a')].map((a) => a.textContent.trim()), hook: !!document.querySelector('[data-kz-session]'),
      script: !!document.querySelector('script[src*="kazahana-session"]'),
    }));
    ok(r.si === 'Sign in' && r.href === '/signin', 'header: default Sign in link changed');
    ok(r.chips.join() === 'Sign in,Account', 'header: default Reader chips are ' + r.chips);
    ok(!r.hook && !r.script && !hit, 'header: hook, script or request present with members_session off');
    await ctx.close();
  }

  // The swap, against a stub.
  const hookOn = async (ctx) => ctx.route(BASE + '/**', async (route) => {
    if (route.request().resourceType() !== 'document') return route.continue();
    const r = await route.fetch();
    const b = (await r.text()).replace('<header class="kz-header ', '<header data-kz-session="/p/members/session" class="kz-header ').replace('</body>', '<script src="/theme/assets/js/kazahana-session.js" defer></script></body>');
    return route.fulfill({ response: r, body: b });
  });
  const json = (o, delay = 0) => async (route) => { if (delay) await new Promise((r) => setTimeout(r, delay)); await route.fulfill({ status: 200, contentType: 'application/json', body: JSON.stringify(o) }); };
  const header = (page) => page.evaluate(() => ({
    si: document.querySelector('.kz-signin')?.textContent.trim(), siHref: document.querySelector('.kz-signin')?.getAttribute('href'),
    aria: document.querySelector('.kz-signin')?.getAttribute('aria-label'),
    label: document.querySelector('[data-kz-reader-label]')?.textContent.trim(),
    chips: [...document.querySelectorAll('[data-kz-reader] a')].map((a) => [a.textContent.trim(), a.getAttribute('href')]),
    img: !!document.querySelector('.kz-header img[src="x"]'), html: document.querySelector('.kz-header').innerHTML,
  }));
  const run = async (name, { width = 1440, js = true, stub, path = '/' }) => {
    const ctx = await browser.newContext(ctxOpts(width, { javaScriptEnabled: js }));
    await withCsp(ctx);
    await hookOn(ctx);
    await ctx.route('**/p/members/session', stub);
    const page = await open(ctx, path);
    if (js) await page.waitForTimeout(400);
    const h = await header(page);
    const csp = js ? await page.evaluate(() => window.__csp) : [];
    ok(!csp.length, `${name}: CSP violations ${csp}`);
    ok(!page.errs.length, `${name}: errors ${page.errs.join(' | ')}`);
    await ctx.close();
    return h;
  };
  const signedOut = (n, h) => { ok(h.si === 'Sign in' && h.siHref === '/signin', `${n}: slot is ${h.si} ${h.siHref}`); ok(h.chips.map((c) => c[0]).join() === 'Sign in,Account' && h.label === 'Reader', `${n}: menu changed ${h.chips} ${h.label}`); };
  const dana = { signed_in: true, name: 'Dana', saved: 3, account_url: '/account', signout_url: '/account' };

  let h = await run('a-desktop', { stub: json(dana) });
  ok(h.si === 'Dana' && h.siHref === '/account', `a: slot is ${h.si} ${h.siHref}`);
  ok(h.aria === 'Account (Dana)', 'a: aria-label is ' + h.aria);
  h = await run('a-mobile', { width: 390, stub: json(dana) });
  ok(h.label === 'Signed in as Dana', 'a: label is ' + h.label);
  ok(h.chips.map((c) => c[0]).join() === 'Account,Saved posts,Sign out', 'a: chips are ' + h.chips.map((c) => c[0]));
  h = await run('b', { stub: json({ signed_in: true }) });
  ok(h.si === 'Account' && h.label === 'Signed in', `b: slot ${h.si}, label ${h.label}`);
  signedOut('c', await run('c', { stub: json({ signed_in: false }) }));
  signedOut('d', await run('d', { stub: (r) => r.fulfill({ status: 404, body: 'no' }) }));
  signedOut('e', await run('e', { stub: (r) => r.fulfill({ status: 200, contentType: 'application/json', body: 'not json' }) }));
  signedOut('f', await run('f', { stub: (r) => r.abort() }));
  h = await run('g', { width: 390, stub: json({ signed_in: true, name: 'Dana', account_url: '//evil.example/x', signout_url: 'javascript:alert(1)', saved_url: 'https://evil.example' }) });
  ok(h.chips.length === 3 && h.chips.every((c) => /^\/(?![\/\\])/.test(c[1])), 'g: a chip href is not a same-origin path: ' + JSON.stringify(h.chips));
  ok(/^\/(?![\/\\])/.test(h.siHref), 'g: slot href is ' + h.siHref);
  h = await run('h', { stub: json({ signed_in: true, name: '<img src=x onerror=alert(1)>' }) });
  ok(!h.img && h.si.startsWith('<img'), 'h: the name was parsed as markup: ' + h.si);
  h = await run('k', { stub: json({ signed_in: true, name: '\u{1F600}'.repeat(61) }) });
  ok(Array.from(h.si).length === 60 && !/[\ud800-\udfff]/.test(h.si.replace(/[\ud800-\udbff][\udc00-\udfff]/g, '')), 'k: a long emoji name was cut inside a surrogate pair');
  signedOut('j', await run('j', { js: false, stub: json(dana) }));

  // i) no layout shift when the slot swaps, short and long names, wide and narrow
  for (const width of [1440, 960]) for (const name of ['Dana', 'Alexandra Whitfield-Moore']) {
    const tag = `i@${width} ${name}`;
    const ctx = await browser.newContext(ctxOpts(width));
    await hookOn(ctx);
    await ctx.route('**/p/members/session', json({ ...dana, name }, 500));
    const page = await open(ctx, '/', 'domcontentloaded');
    const box = () => page.evaluate(() => ['.kz-np__name', '.kz-icon', '.kz-mode', '.kz-tile'].map((s) => { const e = document.querySelector(s); const r = e && e.getBoundingClientRect(); return r && r.width ? [r.x, r.y, r.width, r.height] : null; }));
    await page.evaluate(() => document.fonts.ready); // measure the swap, not the web fonts arriving
    const before = await box();
    ok(((await header(page)).si) === 'Sign in', `${tag}: swapped before the stub answered`);
    await page.waitForFunction((n) => document.querySelector('.kz-signin')?.textContent.trim() === n, name, { timeout: 5000 });
    const after = await box();
    before.forEach((b, i) => ok(b === null ? after[i] === null : after[i] !== null && b.every((v, k) => Math.abs(v - after[i][k]) <= 0.5), `${tag}: box ${i} moved ${b} -> ${after[i]}`));
    ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `${tag}: overflow after the swap`);
    await ctx.close();
  }
  {
    const c2 = await browser.newContext(ctxOpts(960));
    await hookOn(c2);
    await c2.route('**/p/members/session', json({ ...dana, name: 'A very long reader name that should be cut off by the slot' }));
    const p2 = await open(c2, '/');
    await p2.waitForTimeout(400);
    ok(!(await p2.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'i: overflow at 960 with a long name');
    await c2.close();
  }

  // Sign in is never ellipsized just above the mobile breakpoint.
  for (const width of [901, 930, 960]) {
    const ctx = await browser.newContext(ctxOpts(width));
    const page = await open(ctx, '/');
    const cut = await page.evaluate(() => { const e = document.querySelector('.kz-signin'); return e ? e.scrollWidth > e.clientWidth : true; });
    ok(!cut, `@${width}: the Sign in slot is cut off`);
    await ctx.close();
  }

  // Margin notes: the enhancer turns each footnote into a note in the gutter (wide) or a tap target (narrow).
  if (want.includes('l30')) {
    const notes = (opts) => browser.newContext(ctxOpts(opts.width, { javaScriptEnabled: opts.js !== false }));
    let ctx = await notes({ width: 1440 }), page = await open(ctx, FREE);
    const n = await page.evaluate(() => ({ notes: document.querySelectorAll('.kz-mn').length, list: document.querySelectorAll('.hm-footnotes li').length, listShown: getComputedStyle(document.querySelector('.hm-footnotes')).display !== 'none' }));
    ok(n.list === 2 && n.notes === n.list, `l30: @1440 ${n.notes} margin notes for ${n.list} footnotes`);
    ok(!n.listShown, 'l30: @1440 the end list is still shown next to the margin notes');
    ok(!page.errs.length, 'l30: errors ' + page.errs.join(' | '));
    await ctx.close();
    ctx = await notes({ width: 390 }); page = await open(ctx, FREE);
    const cb = page.locator('input.kz-mn-t').first();
    await cb.focus();
    await page.keyboard.press('Space');
    ok(await cb.isChecked(), 'l30: @390 Space on the focused note checkbox does not open the note');
    ok(await page.evaluate(() => { const m = document.querySelector('.kz-mn'); return getComputedStyle(m).display !== 'none'; }), 'l30: @390 the opened note is not visible');
    ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), 'l30: @390 overflow');
    await ctx.close();
    ctx = await notes({ width: 1440, js: false }); page = await open(ctx, FREE);
    const off = await page.evaluate(() => ({ mn: document.querySelectorAll('.kz-mn').length, shown: getComputedStyle(document.querySelector('.hm-footnotes')).display !== 'none' }));
    ok(off.mn === 0 && off.shown, 'l30: without JS the footnote list is not the fallback ' + JSON.stringify(off));
    await ctx.close();
  }

  // Tag contrast, light and dark.
  for (const mode of ['light', 'dark']) {
    const ctx = await browser.newContext(ctxOpts(1440, { colorScheme: mode }));
    if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
    for (const p of ['/', '/blog', FREE, PAID]) {
      const page = await open(ctx, p);
      const bad = await page.evaluate(() => {
        const lum = (c) => { const f = (v) => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); };
        const parse = (s) => { const m = s.match(/(?:rgba?|color\(srgb)\(?([^)]+)\)/); if (!m) return null; const p = m[1].split(/[ ,/]+/).filter(Boolean).map(Number); const k = s.startsWith('color') ? 255 : 1; return [p[0] * k, p[1] * k, p[2] * k, p.length > 3 ? p[3] : 1]; };
        const over = (f, b) => [0, 1, 2].map((i) => f[i] * f[3] + b[i] * (1 - f[3]));
        const bgOf = (el) => { for (let n = el; n; n = n.parentElement) { const c = parse(getComputedStyle(n).backgroundColor); if (c && c[3] > 0) return c[3] === 1 ? c : over(c, bgOf(n.parentElement) || [255, 255, 255]); } return [255, 255, 255]; };
        const out = [];
        for (const el of document.querySelectorAll('span.kz-tag')) {
          const fg = parse(getComputedStyle(el).color), bg = bgOf(el);
          const f = over(fg, bg), [a, b] = [lum(f), lum(bg)], ratio = (Math.max(a, b) + .05) / (Math.min(a, b) + .05);
          if (ratio < 4.5) out.push(`${el.className} ${ratio.toFixed(2)}`);
        }
        return out;
      });
      ok(!bad.length, `contrast ${mode} ${p}: ${bad.join(', ')}`);
      await page.close();
    }
    await ctx.close();
  }
  if (want.includes('l31')) {
    // 12 topics and 8 menu items (dev seed): the menu row wraps instead of running off the left edge.
    for (const width of [1024, 1440]) {
      const ctx = await browser.newContext(ctxOpts(width));
      for (const p of ['/', '/blog', '/about', '/signin', FREE]) {
        const page = await open(ctx, p);
        const r = await page.evaluate(() => {
          const links = [...document.querySelectorAll('.kz-np__nav a')].map((a) => a.getBoundingClientRect()).filter((b) => b.width > 0);
          return { n: links.length, left: Math.min(...links.map((b) => b.left)), right: Math.max(...links.map((b) => b.right)), over: document.documentElement.scrollWidth > innerWidth };
        });
        if (p === FREE) {
          ok(r.n === 0, `l31 @${width}${p}: a post shows the menu row (${r.n} links), it gets the bar alone`);
        } else {
          ok(r.n >= 18, `l31 @${width}${p}: only ${r.n} visible menu links; a page and a listing show the menu row`);
          ok(r.left >= 0 && r.right <= width && !r.over, `l31 @${width}${p}: menu row leaves the viewport ${JSON.stringify(r)}`);
        }
        if (p === FREE) {
          const t = await page.$eval('.kz-prose table', (e) => e.getBoundingClientRect().width).catch(() => 0);
          ok(t >= 900, `l31 @${width}: the table is ${t}px wide, want the 920px breakout`);
        }
        await page.close();
      }
      await ctx.close();
    }
  }
  if (want.includes('l31')) {
    // a wide logo (320x80) stays whole in the tile and stays visible on a phone
    const logo = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAUAAAABQCAIAAADnUzvSAAABB0lEQVR4nO3TQQ0AIBDAsJODBmxjEA98yJImFbDP5qwNRM33AuCZgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEGhjADQ5iBIczAEGZgCDMwhBkYwgwMYQaGMANDmIEhzMAQZmAIMzCEGRjCDAxhBoYwA0OYgSHMwBBmYAgzMIQZGMIMDGEXyYg6VfwUbBwAAAAASUVORK5CYII=', 'base64');
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext(ctxOpts(width));
      await ctx.route(BASE + '/__logo.png', (r) => r.fulfill({ status: 200, contentType: 'image/png', body: logo }));
      await ctx.route(BASE + '/', async (route) => {
        const r = await route.fetch();
        const b = (await r.text()).replace(/(<a class="kz-tile"[^>]*>)[\s\S]*?<\/a>/, '$1<img src="/__logo.png" alt="" width="40" height="40"></a>');
        return route.fulfill({ response: r, body: b });
      });
      const page = await open(ctx, '/');
      const t = await page.evaluate(() => { const i = document.querySelector('.kz-header .kz-tile img'); if (!i) return null; const b = i.getBoundingClientRect(); return { w: b.width, h: b.height, fit: getComputedStyle(i).objectFit, shown: b.width > 0, nat: i.naturalWidth }; });
      ok(t && t.nat === 320 && t.shown && t.fit === 'contain' && t.w > 36 && t.w <= 140, `l31 @${width}: the wide logo is cropped or hidden ${JSON.stringify(t)}`);
      ok(!(await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)), `l31 @${width}: overflow with a wide logo`);
      const broken = await page.evaluate(() => {
        const n = document.querySelector('.kz-np__name'), out = [];
        const tw = document.createTreeWalker(n, NodeFilter.SHOW_TEXT);
        for (let t; (t = tw.nextNode());) for (const m of t.data.matchAll(/\S+/g)) {
          const r = document.createRange(); r.setStart(t, m.index); r.setEnd(t, m.index + m[0].length);
          if (r.getClientRects().length > 1) out.push(m[0]);
        }
        return out;
      });
      ok(!broken.length, `l31 @${width}: the site name breaks inside a word next to a wide logo: ${broken.join(', ')}`);
      await ctx.close();
    }
  }
  if (want.includes('l31')) {
    // phone targets: 44px high (and wide, for the icon-like ones)
    const ctx = await browser.newContext(ctxOpts(390));
    const author = await (await open(ctx, FREE)).$eval('.kz-who a', (a) => a.getAttribute('href')).catch(() => '');
    for (const p of ['/', '/blog', '/category/markets', FREE, author].filter(Boolean)) {
      const page = await open(ctx, p);
      const small = await page.evaluate(() => {
        const out = [];
        for (const e of document.querySelectorAll('.kz-mode, .kz-np__right .kz-btn, .kz-chip, .kz-months__nav a, .kz-footer li a, .hm-comment__actions a, .kz-more')) {
          const b = e.getBoundingClientRect();
          if (!b.width || !b.height) continue;
          if (b.height < 43.5 || (e.matches('.kz-mode, .hm-comment__actions a') && b.width < 43.5)) out.push(`${e.className || e.tagName} "${e.textContent.trim().slice(0, 16)}" ${Math.round(b.width)}x${Math.round(b.height)}`);
        }
        return [...new Set(out)];
      });
      ok(!small.length, `l31 @390${p}: targets under 44px: ${small.join('; ')}`);
      await page.evaluate(() => document.querySelectorAll('details.kz-menu').forEach((d) => { d.open = true; }));
      const off = await page.evaluate(() => [...document.querySelectorAll('.kz-chip, .kz-more')].map((e) => [e, e.getBoundingClientRect().height]).filter(([e, h]) => h > 0 && (e.matches('.kz-chip') ? Math.abs(h - 44) > 2 : h > 56)).map(([e, h]) => `${e.className} ${Math.round(h)}px`));
      ok(!off.length, `l31 @390${p}: chips want 44px (box-sizing, centred), more-links at most 56px: ${[...new Set(off)].join('; ')}`);
      await page.close();
    }
    await ctx.close();
  }
  if (want.includes('l31')) {
    // margin notes never run under a wide table or figure
    const ctx = await browser.newContext(ctxOpts(1440));
    const page = await open(ctx, FREE);
    const hit = await page.evaluate(() => {
      const r = (e) => e.getBoundingClientRect(), out = [];
      // worst case: the wide table directly follows the paragraph that carries the first note
      document.querySelector('.kz-mn')?.closest('p')?.after(document.querySelector('.kz-prose table'));
      for (const n of document.querySelectorAll('.kz-mn')) for (const w of document.querySelectorAll('.kz-prose :is(table, figure, .hm-gallery)')) {
        const a = r(n), b = r(w);
        if (a.width && a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top) out.push(`${n.textContent.slice(0, 12)} over ${w.tagName}`);
      }
      return { n: document.querySelectorAll('.kz-mn').length, out };
    });
    ok(hit.n >= 2, 'l31 @1440: the post has no margin notes to test with');
    ok(!hit.out.length, `l31 @1440: a margin note overlaps a wide block: ${hit.out.join('; ')}`);
    await ctx.close();
  }
  if (want.includes('l31')) {
    // kit page: the intro keeps air above the members section's top rule
    const fx = T('dev/publisher-fixture.html').match(/<template id="signin-form">([\s\S]*?)<\/template>/)[1];
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext(ctxOpts(width));
      const page = await open(ctx, '/signin');
      const gap = await page.evaluate((h) => {
        document.querySelector('main').insertAdjacentHTML('beforeend', h);
        const last = document.querySelector('.kz-article .kz-prose').lastElementChild.getBoundingClientRect().bottom;
        return document.querySelector('.hm-section').getBoundingClientRect().top - last;
      }, fx);
      ok(gap >= 32, `l31 @${width}: the page intro sits ${Math.round(gap)}px above the members section rule`);
      await ctx.close();
    }
  }
  if (want.includes('l31')) {
    // a post has the bar alone (no menu row); the Menu button still reaches the menu and topics
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext(ctxOpts(width));
      for (const p of ['/', FREE]) {
        const page = await open(ctx, p);
        const r = await page.evaluate(() => {
          const vis = (e) => !!e && getComputedStyle(e).display !== 'none' && e.getBoundingClientRect().height > 0;
          const sum = document.querySelector('.kz-menu summary');
          return { nav: vis(document.querySelector('.kz-np__nav')), btn: vis(sum), h: document.querySelector('.kz-header').getBoundingClientRect().height };
        });
        const post = p === FREE;
        ok(r.nav === !post, `l31 @${width}${p}: the menu row is ${r.nav ? 'shown on a post' : 'missing'}`);
        ok(!post || (r.btn && r.h < 80), `l31 @${width}${p}: Menu button ${r.btn}, header ${r.h}px`);
        if (post) {
          await page.click('.kz-menu summary');
          const n = await page.evaluate(() => ({ nav: document.querySelectorAll('.kz-menu__list a').length, topics: document.querySelectorAll('.kz-menu .kz-chips a').length }));
          ok(n.nav >= 8 && n.topics >= 12, `l31 @${width}: the Menu panel lost links ${JSON.stringify(n)}`);
        }
        await page.close();
      }
      await ctx.close();
    }
  }
  if (want.includes('l34')) {
    for (const width of [1440, 390]) {
      const ctx = await browser.newContext(ctxOpts(width));
      const post = await open(ctx, FREE);
      const o = await post.evaluate(() => {
        const y = (s) => { const e = document.querySelector(s); return e ? e.getBoundingClientRect().top + scrollY : -1; };
        const end = document.querySelector('.kz-end');
        return { end: y('.kz-end'), prose: y('.kz-prose'), pn: y('.kz-pn'), au: y('.kz-author'), cm: y('#hm-comments'), btn: !!end && !!end.querySelector('a[href]'), h: end ? end.querySelector('h2').textContent : '' };
      });
      ok(o.end > o.prose && o.pn > o.end && o.au > o.pn && o.cm > o.au, `l34 @${width}: post order ${JSON.stringify(o)}`);
      ok(o.btn && /^Get new posts by email$/.test(o.h), `l34 @${width}: the end card has no link or the wrong heading "${o.h}"`);
      await post.close();
      const page = await open(ctx, '/about');
      ok(await page.evaluate(() => !document.querySelector('.kz-end')), `l34 @${width}: a page shows the end-of-post card`);
      await ctx.close();
    }
    {
      const ctx = await browser.newContext(ctxOpts(390));
      const page = await open(ctx, '/');
      const m = await page.evaluate(() => {
        const li = [...document.querySelectorAll('.kz-pop li')].map((e) => e.getBoundingClientRect());
        const ol = document.querySelector('.kz-pop ol');
        return { n: li.length, stacked: li.every((r, i) => !i || r.top >= li[i - 1].bottom - 1), left: Math.min(...li.map((r) => r.left)), right: Math.max(...li.map((r) => r.right)), scroll: ol.scrollWidth > ol.clientWidth };
      });
      ok(m.n >= 2 && m.stacked && !m.scroll && m.right <= 390, `l34 @390: Most read is not a plain vertical list ${JSON.stringify(m)}`);
      await ctx.close();
    }
    {
      // the subscribe page with the plans panel (the plugin's markup, from the fixture): no rule above the right column
      const fx = readFileSync(new URL('./publisher-fixture.html', import.meta.url), 'utf8');
      const ctx = await browser.newContext(ctxOpts(1440));
      const page = await open(ctx, '/subscribe');
      const bt = await page.evaluate(([html]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById('pricing');
        document.querySelector('main').insertAdjacentHTML('beforeend', t.innerHTML);
        return getComputedStyle(document.querySelector('.hm-section--members_pricing')).borderTopWidth;
      }, [fx]);
      ok(bt === '0px', `l34 @1440: a ${bt} rule sits above the plans column`);
      await ctx.close();
    }
    {
      // an episode's audio box (markup of single-episode.html; the seed has no audio) stays inside the text column on a phone
      const fx = readFileSync(new URL('./publisher-fixture.html', import.meta.url), 'utf8');
      const ctx = await browser.newContext(ctxOpts(390));
      const page = await open(ctx, '/podcast/the-price-of-a-pound');
      const r = await page.evaluate(([html]) => {
        const t = new DOMParser().parseFromString(html, 'text/html').getElementById('player');
        document.querySelector('.kz-post-hd').insertAdjacentHTML('beforeend', t.innerHTML);
        const b = document.querySelector('.kz-player').getBoundingClientRect(), h = document.querySelector('.kz-post-hd h1').getBoundingClientRect();
        return { boxL: b.left, boxR: b.right, textL: h.left, textR: h.right };
      }, [fx]);
      ok(r.boxL >= r.textL - 0.5 && r.boxR <= r.textR + 0.5, `l34 @390: the audio box leaves the text margins ${JSON.stringify(r)}`);
      await ctx.close();
    }
    {
      const ctx = await browser.newContext(ctxOpts(1440));
      const page = await open(ctx, '/blog');
      const f = await page.evaluate(() => {
        const form = document.querySelector('main form[role="search"]');
        return form && { action: form.getAttribute('action'), method: form.method, name: form.querySelector('input').name, label: form.querySelector('label').textContent.trim(), chips: document.querySelectorAll('.kz-filter .kz-chip').length, js: !!document.querySelector('main script') };
      });
      ok(f && f.action === '/search' && f.method === 'get' && f.name === 'q' && f.label === 'Search' && f.chips >= 2 && !f.js, `l34: the archive search form is wrong ${JSON.stringify(f)}`);
      await ctx.close();
    }
    {
      const ctx = await browser.newContext(ctxOpts(1440));
      const page = await open(ctx, '/author/tomas-reyes');
      const t = await page.evaluate(() => (document.querySelector('.kz-au__sub') || {}).textContent);
      ok(t === "Get Tomas's posts by email", `l34: the author button reads "${t}"`);
      await ctx.close();
    }
    {
      // dark: an inline body link is the accent (no other hue) and reads at AA on the page colour
      const ctx = await browser.newContext(ctxOpts(1440, { colorScheme: 'dark' }));
      await ctx.addInitScript(() => { try { localStorage.setItem('hm-theme', 'dark'); } catch (e) { /* storage blocked */ } });
      const page = await open(ctx, FREE);
      const d = await page.evaluate(() => {
        const rgb = (v) => { const e = document.createElement('i'); e.style.color = v; document.body.append(e); const c = getComputedStyle(e).color; e.remove(); return c; };
        const lum = (c) => { const n = c.match(/-?[\d.]+/g).map(Number); const f = c.startsWith('color(') ? n.slice(0, 3).map((x) => x) : n.slice(0, 3).map((x) => x / 255); const l = f.map((x) => (x <= 0.04045 ? x / 12.92 : ((x + 0.055) / 1.055) ** 2.4)); return 0.2126 * l[0] + 0.7152 * l[1] + 0.0722 * l[2]; };
        document.querySelector('.kz-prose p').insertAdjacentHTML('beforeend', ' <a id="kz-t-link" href="/about">link</a>');
        const a = getComputedStyle(document.getElementById('kz-t-link')).color, bg = getComputedStyle(document.body).backgroundColor;
        const accent = rgb(getComputedStyle(document.documentElement).getPropertyValue('--kz-primary-text'));
        const [x, y] = [lum(a), lum(bg)];
        return { a, accent, theme: document.documentElement.dataset.theme, ratio: (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05) };
      });
      ok(d.theme === 'dark' && d.a === d.accent && d.ratio >= 4.5, `l34: dark inline link ${JSON.stringify(d)}`);
      await ctx.close();
    }
  }
  await browser.close();
}

if (fails.length) { console.error(fails.map((f) => 'FAIL ' + f).join('\n')); process.exit(1); }
console.log('ok', want.join(' '), BASE ? '+ rendered' : '');
