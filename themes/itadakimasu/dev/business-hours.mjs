#!/usr/bin/env node
// business-hours.mjs <base-url> [seed.json]
//
// Proves the hours path of the theme (dev only, never packaged). The stock seed
// has no business profile, so the footer and /visit fall back to the site's
// hours text. This script signs in as the seed's owner through the API, sets an
// address, a phone, an opening-hours table and a dated closure with
// PATCH /api/v1/settings/site, then fetches / and /visit and checks that the
// footer and the visit block print them. Exit 1 on any miss.
//
//   scripts/dev-site.sh restaurant themes/itadakimasu --serve
//   node themes/itadakimasu/dev/business-hours.mjs http://127.0.0.1:PORT site-types/restaurant/seed.json
import { readFileSync } from 'node:fs';

const [base, seedPath = 'site-types/restaurant/seed.json'] = process.argv.slice(2);
if (!base) { console.error('usage: business-hours.mjs <base-url> [seed.json]'); process.exit(64); }
const owner = JSON.parse(readFileSync(seedPath, 'utf8')).owner;
const fail = (msg) => { console.error('FAIL ' + msg); process.exit(1); };

// The settings API takes a Bearer session token, not the admin cookie.
const login = await fetch(base + '/api/v1/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: owner.email, password: owner.password }),
});
const sessionToken = (await login.json().catch(() => ({}))).session_token;
if (!login.ok || !sessionToken) fail(`API sign-in answered ${login.status}`);

const settings = {
  phone: '+44 1632 960123',
  business_hours: 'Closed on bank holidays.',
  address: { street: '1 Example Street', city: 'Sampletown', postal_code: 'AB1 2CD', country: 'United Kingdom' },
  business_profile: {
    office: true,
    business_type: 'Restaurant',
    opening_hours: [{ days: ['Tuesday', 'Wednesday'], opens: '12:00', closes: '22:30' }],
    special_hours: [{ from: '2030-12-24', to: '2030-12-26', closed: true }],
  },
};
const patch = await fetch(base + '/api/v1/settings/site', {
  method: 'PATCH',
  headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${sessionToken}` },
  body: JSON.stringify(settings),
});
if (!patch.ok) fail(`PATCH /api/v1/settings/site answered ${patch.status}: ${(await patch.text()).slice(0, 300)}`);

const get = async (path) => {
  const res = await fetch(base + path);
  if (res.status !== 200) fail(`${path} answered ${res.status}`);
  return res.text();
};
const between = (html, open, close) => {
  const i = html.indexOf(open);
  if (i < 0) return '';
  const j = html.indexOf(close, i);
  return html.slice(i, j < 0 ? undefined : j + close.length);
};
const want = ['Tuesday, Wednesday', '12:00', '22:30', '2030-12-24', '2030-12-26', 'closed', 'Sampletown', 'Closed on bank holidays.'];
let bad = 0;
function expect(label, block) {
  if (!block) { console.error(`FAIL ${label}: block not found`); bad++; return; }
  const missing = want.filter((w) => !block.includes(w));
  for (const w of missing) { console.error(`FAIL ${label}: missing "${w}"`); bad++; }
  if (!missing.length) console.log(`ok   ${label}`);
}
expect('footer on /', between(await get('/'), '<footer class="ita-footer"', '</footer>'));
expect('visit block on /visit', between(await get('/visit'), '<section class="ita-visit"', '</section>'));
if (bad) process.exit(1);
console.log('business-hours: OK');
