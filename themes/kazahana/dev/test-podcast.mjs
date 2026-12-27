// Dev only. Renders the podcast helpers through dev/gate-render (go run) and checks the output:
// when kz-pod-css links assets/podcast.css, the player, season chips and listen links markup,
// and guards the layout source and the bundle.
// Usage: node themes/kazahana/dev/test-podcast.mjs   (needs Go)
import { execFileSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = (p) => fileURLToPath(new URL(p, import.meta.url));
const THEME = here('..');
const out = mkdtempSync(join(tmpdir(), 'kzp-'));
execFileSync('go', ['run', here('gate-render/main.go'), THEME, here('podcast-cases.json'), out], { stdio: 'inherit' });
const R = (n) => readFileSync(join(out, n + '.html'), 'utf8');

const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const count = (s, re) => (s.match(re) || []).length;

const L = '<link rel="stylesheet" href="/theme/assets/podcast.css">\n';
for (const n of ['css-guest', 'css-episode-pod', 'css-archive-pod', 'css-block-hero', 'css-block-listen', 'css-block-team', 'css-account-feed']) ok(R(n) === L, n + ': expected the podcast.css link');
for (const n of ['css-episode-pub', 'css-archive-pub', 'css-account-plain', 'css-post']) ok(R(n) === '', n + ': expected nothing');

const p = R('player');
for (const s of ['data-kz-player', '<audio controls preload="none" src="/media/a.mp3">', '<div class="kz-pl" hidden>', 'max="3064"', '51:04']) ok(p.includes(s), 'player: missing ' + s);
ok(count(p, /<button [^>]*type="button"/g) === 4, 'player: four typed buttons');
ok(count(p, /<button[^>]*>(?:(?!<\/button>)[\s\S])*class="kz-sr"/g) === 4, 'player: every button has a .kz-sr name');

const s3 = R('seasons-3');
for (const n of [1, 2, 3]) ok(s3.includes('?season=' + n), 'seasons: chip ' + n);
ok(count(s3, /aria-current="page"/g) === 1 && /\?season=2" aria-current="page"/.test(s3), 'seasons: aria-current only on 2');
ok(R('seasons-1') === '', 'seasons: nothing with one season');

const ls = R('listen');
ok(count(ls, /class="kz-listen__app"/g) === 1, 'listen: one app link');
ok(!ls.includes('javascript:'), 'listen: no javascript: url');
ok(/data-kz-copy="\/p\/members\/podcast\.xml" hidden/.test(ls), 'listen: hidden copy button with the feed');
ok(/<a class="kz-listen__url" data-kz-abs href="\/p\/members\/podcast\.xml">/.test(ls), 'listen: the feed link is marked for the full address');
ok(/querySelectorAll\('\[data-kz-abs\]'\)\.forEach\(absolute\)/.test(readFileSync(join(THEME, 'assets/js/kazahana-player.js'), 'utf8')), 'listen: the script resolves the shown feed address');
ok(ls.includes('<script src="/theme/assets/js/kazahana-player.js" defer></script>'), 'listen: player script');
ok(!/<script(?![^>]*\ssrc=)/.test(ls), 'listen: no inline script');

// layouts cannot run without core: guard their source
const src = (f) => readFileSync(join(THEME, f), 'utf8');
const ep = src('layouts/single-episode.html');
ok(ep.includes('{{with .EntryAccess}}{{if and .Gated (not .Granted)}}{{$open = false}}'), 'single-episode: gated, not granted closes the player');
ok(ep.includes('{{if $open}}{{with $a.transcript}}<details{{if $pod}} id="transcript"{{end}} class="kz-tr">'), 'single-episode: transcript only when open');
ok(ep.includes('{{else}}{{with $e.Image}}<img class="kz-ep-art"'), 'single-episode: publisher art branch intact');
ok(!src('partials/scripts.html').includes('kazahana-player'), 'scripts.html: no player script');
for (const f of readdirSync(join(THEME, 'assets/css'), { recursive: true })) {
  if (!f.endsWith('.css')) continue;
  ok(!/\.kz-(pl|guests|listen)\b/.test(readFileSync(join(THEME, 'assets/css', f), 'utf8')), 'assets/css/' + f + ': podcast selector in the bundle');
}

rmSync(out, { recursive: true, force: true });
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('ok   test-podcast');
