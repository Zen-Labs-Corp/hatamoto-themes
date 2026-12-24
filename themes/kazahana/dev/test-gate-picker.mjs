// Dev only. Renders the gate and the home about card through dev/gate-render (go run)
// and checks the output: the 1.3.0 fallback byte for byte, the picker markup, the
// piece-by-piece degradation and that only the CONTRACT region reads core data.
// Usage: node themes/kazahana/dev/test-gate-picker.mjs   (needs Go)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const THEME = here('..');
const out = mkdtempSync(join(tmpdir(), 'kzg-'));
execFileSync('go', ['run', here('gate-render/main.go'), THEME, here('gate-cases.json'), out], { stdio: 'inherit' });
const R = (n) => readFileSync(join(out, n + '.html'), 'utf8');
const G = (n) => readFileSync(here('gate-golden/' + n + '.html'), 'utf8');
const count = (s, t) => s.split(t).length - 1;

const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const eq = (a, b, m) => ok(a === b, m + ': differs from the 1.3.0 golden');

// no plan data: the 1.3.0 gate, byte for byte
eq(R('fallback-paid'), G('fallback-paid'), 'fallback-paid');
eq(R('fallback-members'), G('fallback-members'), 'fallback-members');
eq(R('members-with-plans'), G('fallback-members'), 'members-with-plans');
for (const n of ['malformed', 'minutes-no-plans', 'only-free']) eq(R(n), G('fallback-paid'), n);

// junk entries in the list are skipped, the one valid plan still gets a picker
ok(count(R('malformed-2'), 'name="tier"') === 1, 'malformed-2: expected a picker with the one valid plan');

// the picker
const a = R('picker-anon');
ok(a.includes('6 more minutes for Ledger Pro readers'), 'anon: cut label');
ok(count(a, '<form') === 2, 'anon: expected the picker form and the free form');
ok(count(a, '<legend') === 2 && count(a, '<fieldset') === 2, 'anon: two fieldsets with a legend each');
ok(/name="interval"[^>]*value="year"[^>]*checked/.test(a), 'anon: yearly not checked');
ok(count(a, 'name="tier"') === 3, 'anon: three plan radios');
ok(/<input[^>]*value="ledger-pro" checked/.test(a), 'anon: recommended plan not checked');
ok(/<label[^>]*for="hm-kz-gate-email"/.test(a) && /type="email"[^>]*autocomplete="email"[^>]*required|type="email"[^>]*required[^>]*autocomplete="email"/.test(a), 'anon: email field');
ok(a.includes('>Sign in<'), 'anon: no Sign in link');
ok(a.includes('€90') && a.includes('€7.50 a month, billed yearly') && a.includes('2 months free'), 'anon: prices');
ok(a.includes('Start 14 days free') && a.includes('Join free'), 'anon: buttons');
for (const n of ['picker-anon', 'picker-upgrade', 'picker-tiers', 'bad-action', 'bad-action-2', 'five-plans']) {
  ok(!/<script|\son[a-z]+=|javascript:/i.test(R(n)), n + ': inline script, on*= or javascript:');
}

// the free plan has its own form: Enter in either email field submits the right action (no JS needed)
{
  const [pickerForm, freeForm] = a.split('</form>');
  ok(!/formaction/.test(a), 'free: a button switches the action with formaction again');
  ok(pickerForm.includes('action="/p/members/checkout"') && !pickerForm.includes('Join free') && !pickerForm.includes('/p/members/signup'), 'free: picker form must hold no Join free button');
  ok(/class="[^"]*kz-free[^"]*" method="post" action="\/p\/members\/signup"/.test(freeForm) && freeForm.includes('type="email"') && freeForm.includes('required') && freeForm.includes('>Join free<') && !freeForm.includes('name="tier"') && !freeForm.includes('name="interval"'), 'free: own signup form with email and Join free');
  ok(count(pickerForm, '<button') === 1, 'free: picker form must have one submit button');
}
ok(!R('picker-no-signup').includes('kz-free'), 'free: free form printed without signup action');

// billing interval: a plan is never posted with an interval it does not sell, and no price is printed twice
const rows = (h) => h.split('<label class="kz-plan ').slice(1);
const posted = (h) => (/name="interval" value="(month|year)"(?! id)/.exec(h) || [])[1] || '';
for (const n of ['interval-all-monthly', 'interval-mixed', 'interval-yearly-only', 'interval-mixed-disabled', 'picker-anon', 'picker-tiers', 'picker-upgrade', 'picker-signed-in', 'picker-jpy']) {
  const h = R(n), toggle = h.includes('id="hm-kz-int-m"');
  ok(!toggle || !/<input type="hidden" name="interval"/.test(h), n + ': toggle and hidden interval together');
  ok(toggle || posted(h) !== '', n + ': no toggle and no interval posted');
  for (const r of rows(h)) {
    const id = /name="tier" value="([^"]+)"/.exec(r)[1];
    if (r.includes('kz-plan--free')) continue;
    const dis = /<input[^>]*disabled/.test(r), sells = (k) => r.includes('<span class="kz-p' + k + '">');
    ok(count(r, 'class="kz-pm"') <= 1 && count(r, '<small>a year</small>') <= 1 && !(sells('m') && sells('y') && !toggle), n + '/' + id + ': price printed twice');
    if (toggle) { ok(sells('m') && sells('y'), n + '/' + id + ': toggle shown but the plan lacks a price'); continue; }
    const want = posted(h) === 'month' ? 'm' : 'y';
    ok(dis || (sells(want) && !sells(want === 'm' ? 'y' : 'm')), n + '/' + id + ': selectable plan does not sell the posted interval');
    ok(!dis || /only<\/span>|Your plan/.test(r), n + '/' + id + ': disabled plan not explained');
  }
  ok(!/<input[^>]*checked[^>]*disabled|<input[^>]*disabled[^>]*checked/.test(h), n + ': a disabled radio is pre-selected (posts no plan)');
}
ok(posted(R('interval-all-monthly')) === 'month' && !R('interval-all-monthly').includes('kz-bill') && !R('interval-all-monthly').includes('class="kz-py"'), 'interval-all-monthly: month, no toggle, one price');
ok(posted(R('interval-yearly-only')) === 'year' && !R('interval-yearly-only').includes('class="kz-pm"'), 'interval-yearly-only: year, one price');
ok(posted(R('interval-mixed')) === 'month', 'interval-mixed: interval most plans sell');
{
  const d = R('interval-mixed-disabled');
  ok(posted(d) === 'year' && /value="mo" disabled/.test(d) && d.includes('Monthly only'), 'interval-mixed-disabled: monthly-only plan must not be selectable under yearly');
  ok(!/value="mo"[^>]*checked/.test(d), 'interval-mixed-disabled: monthly-only plan pre-selected');
}
// the reader's own plan is the only paid plan: the 1.3.0 card, not a disabled pre-selection
eq(R('interval-own-plan-only'), G('fallback-paid'), 'interval-own-plan-only');

const u = R('picker-upgrade');
ok(u.includes('Upgrade') && u.includes('Your plan'), 'upgrade: no Upgrade or Your plan');
ok(!u.includes('name="email"') && !u.includes('/signin') && !u.includes('Join free'), 'upgrade: email, Sign in or Join free shown');
ok(/<input type="radio" name="tier" value="free" disabled>/.test(u), 'upgrade: own plan row not disabled');

const sgn = R('picker-signed-in');
ok(!sgn.includes('name="email"') && !sgn.includes('Your plan') && !sgn.includes('Join free') && !sgn.includes('/signin'), 'signed-in: anonymous pieces shown');

// actions that fail cta or hasPrefix "/p/", or are missing: no form, the 1.3.0 links
for (const n of ['bad-action', 'bad-action-2', 'picker-no-checkout']) {
  const h = R(n);
  ok(!h.includes('<form') && h.includes('See plans') && !h.includes('name="email"') && !h.includes('Join free'), n + ': checkout pieces left in');
}

// partial data
const np = R('picker-no-prices');
ok(!np.includes('kz-bill') && !np.includes('name="interval"') && !np.includes('kz-pm'), 'no-prices: toggle or price printed');
ok(R('picker-no-minutes').includes('the rest is for Ledger Pro readers'), 'no-minutes: cut label');
ok(R('picker-zero-minutes').includes('the rest is for Ledger Pro readers'), 'zero-minutes: cut label');
const ns = R('picker-no-signup');
ok(ns.includes('<form') && !ns.includes('Join free') && /name="tier" value="free" disabled/.test(ns), 'no-signup: Join free or free radio enabled');
ok(!R('picker-no-months-free').includes('months free'), 'no-months-free: badge printed');
const j = R('picker-jpy');
ok(j.includes('¥1200') && j.includes('12 CHF'), 'jpy: symbol or code');
ok(count(R('five-plans'), 'name="tier"') === 5 && R('five-plans').includes('kz-go--def'), 'five-plans: generic label');

// the home rail
const on = R('rail-on'), off = R('rail-off');
ok(on.includes('action="/p/members/signup"') && on.includes('for="hm-kz-rail-email"') && on.includes('autocomplete="email"') && on.includes('Ledger Pro is €90 a year.') && on.includes('href="/subscribe"'), 'rail-on: form or price line');
ok(!off.includes('<form') && off.includes('kz-btn--accent') && !off.includes('€90'), 'rail-off: 1.3.0 button expected');

// ISC-10: core data is read only inside the CONTRACT region
const lines = readFileSync(here('../partials/kazahana-gate.html'), 'utf8').split('\n');
const start = lines.findIndex((l) => l.includes('CONTRACT region start')), end = lines.findIndex((l) => l.includes('CONTRACT region end'));
ok(start >= 0 && end > start, 'contract: region markers missing');
lines.forEach((l, i) => { if (/\.Content\.|\.P\./.test(l) && (i < start || i > end)) fails.push(`contract: line ${i + 1} reads core data outside the CONTRACT region`); });

// enrolled: the course gate
const e = R('enrolled-anon');
ok(e.includes('This lesson is part of Watercolour from zero') && e.includes('href="/enrol?course=watercolour-from-zero"') && e.includes('14 lessons. €89') && /href="\/signin\?from=(\/|%2f)courses(\/|%2f)/i.test(e) && !e.includes('name="tier"'), 'enrolled-anon: course card');
ok(!R('enrolled-signed-in').includes('/signin'), 'enrolled-signed-in: sign in link shown');
ok(R('enrolled-free').includes('6 lessons. Free') && R('enrolled-free').includes('course=painting-with-children'), 'enrolled-free');
ok(count(R('enrolled-two'), 'Enrol now') === 2 && count(R('enrolled-two'), '<h2') === 1, 'enrolled-two');
for (const n of ['enrolled-no-plans', 'enrolled-bad-id']) ok(R(n).includes('for enrolled students') && !R(n).includes('/enrol?'), n + ': generic card');
ok(R('enrolled-no-plans').includes('href="/courses/watercolour-from-zero">See the course') && R('enrolled-no-plans').includes('/signin'), 'enrolled-no-plans: link to the course and sign in');
ok(R('enrolled-signed-in').includes('href="/enrol?course='), 'enrolled-signed-in: enrol link');
eq(R('tiers-paid'), G('fallback-paid'), 'tiers-paid');
ok(!R('enrolled-tiers-string').includes('kz-gate--course'), 'enrolled-tiers-string');
ok(count(R('tiers-course-picker'), 'name="tier"') >= 1 && !R('tiers-course-picker').includes('kz-gate--course'), 'tiers-course-picker: 1.5.0 picker expected');

// the sticky action row (<= 719px): only on tall viewports, and focus is scrolled clear of it
{
  const css = readFileSync(here('../assets/css/publisher.css'), 'utf8');
  const blocks = css.split('@media ').slice(1);
  const sticky = blocks.filter((b) => /kz-gate__act[^{]*\{[^}]*position:\s*sticky/.test(b));
  ok(sticky.length === 1 && /^\(max-width: 719px\) and \(min-height: \d+px\)/.test(sticky[0]), 'css: sticky action row not limited to tall viewports');
  ok(sticky.length === 1 && /scroll-padding-block-end:\s*\d/.test(sticky[0]), 'css: no scroll-padding-block-end next to the sticky row');
  ok(!/kz-gate__act[^{]*\{[^}]*position:\s*sticky/.test(css.split('@media ')[0] + blocks.filter((b) => !/min-height/.test(b.split('{')[0])).join('')), 'css: sticky action row outside the tall-viewport media query');
}

rmSync(out, { recursive: true, force: true });
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('ok   test-gate-picker');
