// Dev only. Renders the course helpers through dev/gate-render (go run) and checks the output:
// when kz-crs-css links assets/courses.css and when it prints nothing.
// Usage: node themes/kazahana/dev/test-courses.mjs   (needs Go)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const THEME = here('..');
const out = mkdtempSync(join(tmpdir(), 'kzc-'));
execFileSync('go', ['run', here('gate-render/main.go'), THEME, here('courses-cases.json'), out], { stdio: 'inherit' });
const R = (n) => readFileSync(join(out, n + '.html'), 'utf8');

const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };

const L = '<link rel="stylesheet" href="/theme/assets/courses.css">\n';
for (const n of ['css-course', 'css-lesson', 'css-enrol-page', 'css-certificate', 'css-account-courses']) ok(R(n) === L, n + ': expected the courses.css link');
for (const n of ['css-account-plain', 'css-post', 'css-none']) ok(R(n) === '', n + ': expected nothing');

// layouts cannot run without core: guard their source
const src = (f) => readFileSync(join(THEME, f), 'utf8');
ok(/kz-course__main">\n\{\{if \.Body\}\}<div class="kz-prose hm-prose">\{\{\(docBody \.Body\)\.HTML\}\}/.test(src('layouts/single-course.html')), 'single-course: prints .Body in the main column');
for (const f of ['layouts/single-course.html', 'partials/kazahana-courses.html']) ok(src(f).includes('{{if or (eq .Type "hero") .Native}}{{$hero = true}}'), f + ': a builder (native) first block counts as the hero');

rmSync(out, { recursive: true, force: true });
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('ok   test-courses');
