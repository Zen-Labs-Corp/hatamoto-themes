// Dev only. Renders the podcast helpers through dev/gate-render (go run) and checks the output:
// when kz-pod-css links assets/podcast.css, the player, season chips and listen links markup,
// the episode media block (player for any episode with audio, aria-label, art fallback), and guards the
// layout source, the player speeds, the form contrast rules and the bundle.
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
for (const n of ['css-guest', 'css-episode-pod', 'css-archive-pod', 'css-block-hero', 'css-block-listen', 'css-block-team', 'css-account-feed', 'css-episode-audio']) ok(R(n) === L, n + ': expected the podcast.css link');
for (const n of ['css-episode-pub', 'css-archive-pub', 'css-account-plain', 'css-post']) ok(R(n) === '', n + ': expected nothing');

const p = R('player');
for (const s of ['data-kz-player', '<audio controls preload="none" src="/media/a.mp3">', '<div class="kz-pl" hidden>', 'max="3064"', '51:04']) ok(p.includes(s), 'player: missing ' + s);
ok(count(p, /<button [^>]*type="button"/g) === 4, 'player: four typed buttons');
ok(count(p, /<button[^>]*>(?:(?!<\/button>)[\s\S])*class="kz-sr"/g) === 4, 'player: every button has a .kz-sr name');

const pt = R('player-titled');
ok(/<audio [^>]*aria-label="Rye &amp; flour"/.test(pt), 'player-titled: audio has the episode title as its name');

const em = R('ep-media-plain');
for (const s of ['data-kz-player', '<div class="kz-pl" hidden>', '<audio controls preload="none" src="/media/a.mp3" aria-label="Public pilot">', '<script src="/theme/assets/js/kazahana-player.js" defer></script>']) ok(em.includes(s), 'ep-media-plain: missing ' + s);
ok(count(em, /<button [^>]*type="button"/g) === 4, 'ep-media-plain: four typed buttons');
for (const n of ['ep-media-closed', 'ep-media-noaudio', 'ep-media-blank']) ok(!R(n).includes('<audio') && R(n).includes('class="kz-ep-art"'), n + ': art, no player');
ok(!R('ep-media-badurl').includes('<audio') && !R('ep-media-badurl').includes('javascript:'), 'ep-media-badurl: no player, no javascript: url');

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
ok(ep.includes('{{if $open}}{{with $a.transcript}}<details id="transcript" class="kz-tr">'), 'single-episode: transcript only when open, id always');
ok(ep.includes('{{template "kz-ep-media" dict "A" $a "Open" $open'), 'single-episode: media through kz-ep-media');
ok(!ep.includes('and $pod $open $a.audio'), 'single-episode: player not gated by episode_type or guests');
ok(!/<audio /.test(ep), 'single-episode: no audio markup of its own');
ok(/RATES = \[1, 1\.25, 1\.5, 2\]/.test(src('assets/js/kazahana-player.js')), 'player script: speeds 1, 1.25, 1.5, 2');
const kcss = src('assets/css/kazahana.css');
ok(/\.hm-form\s*\{[^}]*--ht-line:\s*var\(--kz-edge\)/.test(kcss), 'kazahana.css: form borders use --kz-edge');
ok(count(kcss, /--kz-danger:\s*#/g) === 3, 'kazahana.css: --kz-danger in light and both dark blocks');
ok(!src('partials/scripts.html').includes('kazahana-player'), 'scripts.html: no player script');
for (const f of readdirSync(join(THEME, 'assets/css'), { recursive: true })) {
  if (!f.endsWith('.css')) continue;
  ok(!/\.kz-(pl|guests|listen)\b/.test(readFileSync(join(THEME, 'assets/css', f), 'utf8')), 'assets/css/' + f + ': podcast selector in the bundle');
}

rmSync(out, { recursive: true, force: true });
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('ok   test-podcast');
