// Dev only. Tests for the 1.2.1 fixes and the version (gate links, Save for later, share row).
// Static, no server: node themes/kazahana/dev/test-qa-fixes.mjs [f3 f5 f16 version]
// Rendered: run scripts/dev-site.sh publisher themes/kazahana --serve, then
//   node themes/kazahana/dev/test-qa-fixes.mjs [names] --base http://127.0.0.1:PORT
import { readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';

const T = (p) => readFileSync(new URL('../' + p, import.meta.url), 'utf8');
const args = process.argv.slice(2);
const bi = args.indexOf('--base');
const BASE = bi >= 0 ? (args.splice(bi, 2)[1] || '').replace(/\/$/, '') : '';
if (bi >= 0 && !BASE) { console.error('usage: test-qa-fixes.mjs [names] [--base http://127.0.0.1:PORT]'); process.exit(2); }
const want = args.length ? args : ['f3', 'f5', 'f16', 'version'];
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const tpl = () => T('layouts/single.html') + T('partials/kazahana.html');

const checks = {
  f3() {
    const g = T('partials/kazahana-gate.html'), fx = T('dev/publisher-fixture.html');
    ok(/href="\/subscribe[^"]*from=\{\{/.test(g), 'f3: gate /subscribe link has no from=');
    ok(/href="\/signin[^"]*from=\{\{/.test(g), 'f3: gate /signin link has no from=');
    ok(!/href="\/(subscribe|signin)"/.test(g), 'f3: a bare /subscribe or /signin href is left in the gate');
    ok((fx.match(/\/subscribe\?from=/g) || []).length >= 2 && (fx.match(/\/signin\?from=/g) || []).length >= 2, 'f3: fixture gate hrefs not updated');
  },
  f5() {
    const s = tpl();
    ok(/<form[^>]*method="post"[^>]*action="\/p\/members\/save"/.test(s), 'f5: no save form');
    ok(/name="entity_id" value="\{\{\$?[\w.]*\.ID\}\}"/.test(s), 'f5: entity_id not bound to .Entity.ID');
    ok(/name="return_to" value="\{\{\$?\.?Path\}\}"/.test(s), 'f5: return_to not bound to .Path');
    ok(/members_links[\s\S]{0,200}\/p\/members\/save/.test(s), 'f5: save form not guarded by members_links');
    ok(/template "kz-share"/.test(T('layouts/single.html')), 'f5: single.html does not call kz-share');
  },
  f16() {
    const call = (tpl().match(/template "section-dispatch"[^\n]*?\)\}\}/) || [''])[0];
    for (const [re, what] of [[/"Type" "share_buttons"/, '"Type" "share_buttons"'], [/"Title" /, '"Title"'], [/"Content" \(dict "url" /, '"Content" (dict "url")'], [/"Page" \(dict "Path" /, '"Page" (dict "Path")']]) ok(re.test(call), `f16: section-dispatch call lacks ${what}`);
    for (const d of ['layouts', 'partials', 'sections']) {
      for (const f of readdirSync(new URL('../' + d, import.meta.url))) {
        ok(!/template "plugin\//.test(T(d + '/' + f)), `f16: ${d}/${f} calls a plugin partial`);
      }
    }
  },
  version() {
    const v = JSON.parse(T('theme.json')).version;
    const first = /^## (\d+\.\d+\.\d+)\s*$/m.exec(T('CHANGELOG.md'))?.[1]; // skips "## Unreleased"
    ok(/^\d+\.\d+\.\d+$/.test(v), `version: theme.json version "${v}" is not x.y.z`);
    ok(first === v, `version: first released CHANGELOG heading ${first} differs from theme.json ${v}`);
  },
};
for (const n of want) { if (!checks[n]) { console.error('unknown check ' + n); process.exit(2); } checks[n](); }

if (BASE) {
  const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
  const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });
  const P = '/blog/why-green-coffee-prices-moved-again';
  for (const width of [1440, 390]) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
    const errs = [];
    page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text()); });
    page.on('pageerror', (e) => errs.push(String(e)));
    await page.goto(BASE + P, { waitUntil: 'networkidle' });
    const r = await page.evaluate(() => {
      const f = document.querySelector('form[action="/p/members/save"]');
      const v = (n) => f?.querySelector(`input[name=${n}]`)?.value || '';
      return {
        form: !!f, id: v('entity_id'), ret: v('return_to'), path: location.pathname,
        btn: f?.querySelector('button')?.textContent.trim(), inProse: !!f?.closest('.kz-prose'),
        share: !!document.querySelector('.share-buttons, .share-buttons__list'),
        overflow: document.documentElement.scrollWidth > innerWidth,
      };
    });
    const w = `@${width}: `;
    ok(r.form, w + 'no Save form on the post');
    ok(!!r.id, w + 'entity_id is empty');
    ok(r.ret === r.path, w + `return_to ${r.ret} is not the post path ${r.path}`);
    ok(r.btn === 'Save for later', w + 'button is not "Save for later"');
    ok(!r.inProse, w + 'Save form is inside .kz-prose');
    ok(!r.share, w + 'share-buttons markup present with the plugin absent');
    ok(!(width === 390 && r.overflow), w + 'horizontal overflow');
    ok(!errs.length, w + 'console errors: ' + errs.join(' | '));
    await page.close();
  }
  const page = await browser.newPage();
  await page.goto(BASE + '/about', { waitUntil: 'networkidle' });
  ok(!(await page.$('form[action="/p/members/save"]')), '/about has a Save form');
  await browser.close();
}

if (fails.length) { console.error(fails.map((f) => 'FAIL ' + f).join('\n')); process.exit(1); }
console.log('ok', want.join(' '), BASE ? '+ rendered' : '');
