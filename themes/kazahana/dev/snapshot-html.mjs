// Dev only. Saves the HTML of every "shots" page of a seed, normalised, so two runs can be compared with diff -r.
// Usage: node themes/kazahana/dev/snapshot-html.mjs <base-url> <seed.json> <outdir>
// Normalised (every pattern the base-vs-base control run needed, nothing more):
//   - UUIDs -> <uuid>
//   - media file names /media/<uuid>/<32 hex>[_size].ext (random per site) -> <media>
//   - "dateModified" timestamps (seed time) -> <time>
//   - the base URL (the dev site picks a random port) -> <origin>
// The stylesheet href /theme/assets/theme.<hash>.css is not normalised: its equality proves the bundle is unchanged.
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
const [base, seedPath, out] = process.argv.slice(2);
if (!base || !seedPath || !out) { console.error('usage: snapshot-html.mjs <base-url> <seed.json> <outdir>'); process.exit(64); }
const seed = JSON.parse(readFileSync(seedPath, 'utf8'));
mkdirSync(out, { recursive: true });
const origin = base.replace(/\/$/, '');
const norm = (s) => s.replaceAll(origin, '<origin>').replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/gi, '<uuid>').replace(/(<uuid>\/)[0-9a-f]{32}/g, '$1<media>').replace(/"dateModified":"[^"]*"/g, '"dateModified":"<time>"');
for (const s of seed.shots || []) {
  const r = await fetch(origin + s.path, { redirect: 'manual' });
  writeFileSync(`${out}/${s.name}.html`, `<!-- ${r.status} -->\n` + norm(await r.text()));
}
