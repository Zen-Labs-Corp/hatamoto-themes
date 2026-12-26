// Dev only. Renders kz-assoc-css through dev/gate-render (go run) and checks the output: when it links
// assets/association.css and when it prints nothing; plus source guards for what cannot run without core.
// Usage: node themes/kazahana/dev/test-association.mjs   (needs Go)
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const THEME = here('..');
const out = mkdtempSync(join(tmpdir(), 'kza-'));
execFileSync('go', ['run', here('gate-render/main.go'), THEME, here('association-cases.json'), out], { stdio: 'inherit' });
const R = (n) => readFileSync(join(out, n + '.html'), 'utf8');

const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

const L = '<link rel="stylesheet" href="/theme/assets/association.css">\n';
for (const n of ['css-institutional', 'css-resource', 'css-directory', 'css-profile', 'css-dues', 'css-account-listing', 'css-account-renews']) ok(R(n) === L, n + ': expected the association.css link');
for (const n of ['css-pricing-plain', 'css-account-plain', 'css-post', 'css-none', 'css-signin']) ok(R(n) === '', n + ': expected nothing');

// layouts cannot run without core: guard their source (files that land later are checked once present)
const src = (f) => readFileSync(join(THEME, f), 'utf8');
const has = (f) => existsSync(join(THEME, f));
if (has('layouts/single-resource.html')) ok(src('layouts/single-resource.html').includes('contains (printf "%v" $.Body) `<div class="hm-gated">`'), 'single-resource: the file row is shown only to a reader who got the gated body');
if (has('layouts/archive-resource.html')) ok(src('layouts/archive-resource.html').includes('{{define "content"}}'), 'archive-resource: defines content');
if (has('layouts/single-resource.html')) {
  const r = src('layouts/single-resource.html');
  ok(r.includes('{{define "content"}}') && (r.match(/<h1>/g) || []).length === 1, 'single-resource: defines content with exactly one h1');
  ok(r.includes('href="{{cta $full}}"'), 'single-resource: the Download link goes through cta and keeps the query string');
  ok(!r.includes('{{cta $f}}'), 'single-resource: the stripped name must not be the href');
}
if (has('assets/association.css')) {
  const css = src('assets/association.css');
  ok(!/--hm-[a-z0-9-]+\s*:/.test(css), 'association.css must not set --hm-* (it loads after the owner token style)');
  ok(!css.includes('@import'), 'association.css must not @import');
}

rmSync(out, { recursive: true, force: true });
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('ok   test-association');
