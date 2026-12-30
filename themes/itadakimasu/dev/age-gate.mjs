// Dev only. The core age form (partials/age-gate.html) on a running dev site, with JavaScript off.
// Usage: node themes/itadakimasu/dev/age-gate.mjs <base> <seed.json> <outdir>
// Run the site first (dev/check.sh does): it turns the gate on through the admin form and leaves it on.
// Checks: the form has the initial focus, the form is the first thing in the tab order, every field has a label, the page under it
// is inert, the focus outline shows, a young date-of-birth shows the alert text, a valid one returns
// to the same deep link, and the yes/no method has its two buttons. Fails with the list of problems.
import { createRequire } from 'node:module';
import { readFileSync, mkdirSync } from 'node:fs';
import http from 'node:http';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const owner = JSON.parse(readFileSync(process.argv[3], 'utf8')).owner;
const OUT = process.argv[4] || 'build/shots/itadakimasu-age';
const DEEP = '/products/2022-pinot-noir';
mkdirSync(OUT, { recursive: true });
const problems = [];

// A tiny cookie jar for the admin form.
const jar = new Map();
const NAV = { 'Sec-Fetch-Site': 'same-origin', 'Sec-Fetch-Mode': 'navigate', 'Sec-Fetch-Dest': 'document' };
// node:http, not fetch: fetch drops the Sec-Fetch-* headers the admin guard requires.
function send(path, body) {
  const data = body && new URLSearchParams(body).toString();
  const headers = { ...NAV };
  if (jar.size) headers.Cookie = [...jar].map(([k, v]) => `${k}=${v}`).join('; ');
  if (body) Object.assign(headers, { Origin: BASE, 'X-CSRF-Token': body._csrf, 'Content-Type': 'application/x-www-form-urlencoded', 'Content-Length': Buffer.byteLength(data) });
  return new Promise((resolve, reject) => {
    const req = http.request(BASE + path, { method: body ? 'POST' : 'GET', headers }, (res) => {
      for (const c of res.headers['set-cookie'] || []) { const [kv] = c.split(';'); const i = kv.indexOf('='); jar.set(kv.slice(0, i), kv.slice(i + 1)); }
      const chunks = [];
      res.on('data', (d) => chunks.push(d));
      res.on('end', () => resolve({ status: res.statusCode, text: Buffer.concat(chunks).toString() }));
    });
    req.on('error', reject);
    req.end(data);
  });
}
async function csrf(path) {
  const { text } = await send(path);
  return (text.match(/<meta name="csrf-token" content="([^"]*)"/) || [])[1] || jar.get('hatamoto_csrf') || '';
}
async function setGate(method) {
  const r = await send('/admin/settings/age-confirmation', {
    _csrf: await csrf('/admin/settings/age-confirmation'), on: 'true', method, min_age: '18', days: '30',
    message: "We don't keep your date of birth. Please enjoy responsibly.", leave_url: 'https://www.example.com/',
    'country.0': 'US', 'age.0': '21',
  });
  if (r.status !== 303) throw new Error(`age settings answered ${r.status}, want 303: ${r.text.replace(/<[^>]*>|\s+/g, " ").slice(0, 300)}`);
}

const login = await send('/admin/login', { _csrf: await csrf('/admin/login'), email: owner.email, password: owner.password });
if (login.status !== 303) throw new Error(`admin login answered ${login.status}, want 303`);
await setGate('dob');

const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

async function gateChecks(page, where) {
  const gate = page.locator('.hm-age-gate.ita-age');
  if (!(await gate.isVisible())) problems.push(`${where}: the age form is not visible`);
  if (!(await page.locator('.hm-age-gate__page[inert]').count())) problems.push(`${where}: the page under the form is not inert`);
  const unlabelled = await page.evaluate(() => [...document.querySelectorAll('.hm-age-gate input:not([type=hidden]), .hm-age-gate select')]
    .filter((el) => !el.id || !document.querySelector(`label[for="${el.id}"]`)).map((el) => el.name));
  if (unlabelled.length) problems.push(`${where}: no label for ${unlabelled.join(', ')}`);
  if (!(await page.evaluate(() => !!document.activeElement?.closest('.hm-age-gate')))) problems.push(`${where}: no initial focus inside the form`);
  await page.keyboard.press('Tab');
  const focus = await page.evaluate(() => {
    const el = document.activeElement, cs = getComputedStyle(el);
    return { inGate: !!el.closest('.hm-age-gate'), outline: cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) > 0 };
  });
  if (!focus.inGate) problems.push(`${where}: the first Tab does not land in the form`);
  if (!focus.outline) problems.push(`${where}: no visible focus outline`);
}

for (const [mode, w, js] of [['light', 1440, false], ['light', 390, false], ['dark', 390, true]]) {
  const where = `age ${mode} ${w}${js ? '' : ' (no JS)'}`;
  const ctx = await browser.newContext({ viewport: { width: w, height: 900 }, colorScheme: mode, javaScriptEnabled: js });
  if (mode === 'dark') await ctx.addInitScript(() => localStorage.setItem('hm-theme', 'dark'));
  const page = await ctx.newPage();
  await page.goto(BASE + DEEP, { waitUntil: 'networkidle' });
  await gateChecks(page, where);
  if (w === 390 && (await page.evaluate(() => document.documentElement.scrollWidth)) > 391) problems.push(`${where}: horizontal overflow`);
  await page.screenshot({ path: `${OUT}/age-${mode}-${w}.png`, fullPage: true });

  if (mode === 'light' && w === 390) {
    const fill = async (d, m, y) => {
      await page.fill('#hm-age-day', d); await page.fill('#hm-age-month', m); await page.fill('#hm-age-year', y);
      await page.selectOption('#hm-age-country', 'GB');
    };
    await fill('1', '1', String(new Date().getFullYear() - 10));
    await Promise.all([page.waitForNavigation(), page.click('.hm-age-gate button[type=submit]')]);
    const alert = (await page.locator('.hm-age-gate [role=alert]').first().textContent().catch(() => '')) || '';
    if (!alert.trim()) problems.push(`${where}: a young date shows no alert text`);
    await page.screenshot({ path: `${OUT}/age-young-390.png`, fullPage: true });
    await fill('14', '03', '1991');
    const [resp] = await Promise.all([page.waitForNavigation(), page.click('.hm-age-gate button[type=submit]')]);
    if (new URL(page.url()).pathname !== DEEP) problems.push(`${where}: a valid date ended on ${page.url()}, want ${DEEP}`);
    else if (await page.locator('.hm-age-gate').count()) problems.push(`${where}: the form is still there after a valid date (status ${resp && resp.status()})`);
    else console.log('ok   valid date returns to the deep link');
  }
  await ctx.close();
  console.log('ok  ', where);
}

await setGate('yesno');
const ctx = await browser.newContext({ viewport: { width: 390, height: 900 }, javaScriptEnabled: false });
const page = await ctx.newPage();
await page.goto(BASE + DEEP, { waitUntil: 'networkidle' });
if ((await page.locator('.hm-age-gate button[type=submit]').count()) !== 2) problems.push('yes/no: want two submit buttons');
if (!(await page.evaluate(() => !!document.activeElement?.closest('.hm-age-gate')))) problems.push('yes/no: no initial focus inside the form');
await page.screenshot({ path: `${OUT}/age-yesno-390.png`, fullPage: true });
await ctx.close();
await browser.close();
if (problems.length) { console.error(problems.join('\n')); process.exit(1); }
