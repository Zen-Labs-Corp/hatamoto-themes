// Dev only. Rendered checks for the courses QA follow-ups (UX-1, UX-2, UX-5, UX-8), on a running dev site:
//   themes/kazahana/dev/courses-site.sh --serve   then   node themes/kazahana/dev/test-courses-ux.mjs http://127.0.0.1:PORT
// UX-1 the footer credit is told apart from the text around it by more than colour (underline).
// UX-2 a lesson title in the outline column with a "Free preview" badge keeps more than one word per line.
// UX-5 a 40-character certificate name without spaces stays inside the card at 390 px.
// UX-8 header and footer text links are at least 24 px high.
import { createRequire } from 'node:module';

const { chromium } = createRequire(new URL('../../../scripts/', import.meta.url))('playwright-core');
const BASE = (process.argv[2] || 'http://127.0.0.1:8080').replace(/\/$/, '');
const fails = [];
const ok = (c, m) => { if (!c) fails.push(m); };
const browser = await chromium.launch({ executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox'] });

const lesson = `<section class="hm-section hm-section--members_course_player"><div class="hm-crs hm-crs-player"><nav class="hm-crs hm-crs-outline" aria-label="Course outline"><section class="hm-crs-outline__module"><h3>Basics</h3><ol>
<li class="hm-crs-outline__item hm-crs-outline__item--preview"><span>1</span> <a href="#">What you need</a> <small>Free preview</small> <small>4 min</small></li>
<li class="hm-crs-outline__item"><span>2</span> <a href="#">Your first wash</a> <small>12 min</small></li></ol></section></nav></div></section>`;
const cert = `<section class="hm-section hm-section--members_certificate"><article class="hm-crs hm-crs-certificate"><h1>Certificate of completion</h1><p>ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmn</p><p>Watercolour from zero</p></article></section>`;

for (const [w, h] of [[1440, 900], [390, 800]]) {
  const page = await browser.newPage({ viewport: { width: w, height: h } });
  await page.goto(BASE + '/about');
  const m = await page.evaluate(() => {
    const c = document.querySelector('.kz-credit');
    const small = [...document.querySelectorAll('.kz-hd a, .kz-footer a')].map((a) => [a.textContent.trim(), a.getBoundingClientRect().height, getComputedStyle(a).display]).filter(([, hh, d]) => hh > 0 && d !== 'none');
    return { deco: c && getComputedStyle(c).textDecorationLine, small };
  });
  ok(m.deco && m.deco.includes('underline'), `UX-1 @${w}: credit link has text-decoration "${m.deco}"`);
  for (const [t, hh, d] of m.small) ok(hh >= 24 || d === 'inline', `UX-8 @${w}: "${t}" is ${hh}px high`);
  // inline links inside a text block are exempt in WCAG 2.2; the footer list and the header menu are not
  const lists = await page.evaluate(() => [...document.querySelectorAll('.kz-hd__nav a, .kz-footer li a')].filter((a) => a.getBoundingClientRect().height > 0).map((a) => [a.textContent.trim(), a.getBoundingClientRect().height]));
  for (const [t, hh] of lists) ok(hh >= 24, `UX-8 @${w}: list link "${t}" is ${hh}px high`);
  if (w === 1440) {
    await page.goto(BASE + '/courses/watercolour-from-zero/watercolour-from-zero-what-you-need');
    await page.evaluate((html) => { document.querySelector('.kz-lesson__body').insertAdjacentHTML('afterend', html); const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/theme/assets/courses.css'; if (!document.querySelector('link[href*="courses.css"]')) document.head.append(l); }, lesson);
    await page.waitForTimeout(300);
    const t = await page.evaluate(() => { const a = document.querySelector('.hm-crs-outline__item--preview a'); const r = a.getBoundingClientRect(); return { w: r.width, h: r.height, lh: parseFloat(getComputedStyle(a).lineHeight) || 20 }; });
    ok(t.h <= t.lh * 1.5, `UX-2: "What you need" wraps to ${Math.round(t.h / t.lh)} lines in a ${Math.round(t.w)}px title`);
  } else {
    await page.goto(BASE + '/certificate');
    await page.evaluate((html) => { document.querySelector('main').innerHTML = html; const l = document.createElement('link'); l.rel = 'stylesheet'; l.href = '/theme/assets/courses.css'; document.head.append(l); }, cert);
    await page.waitForTimeout(300);
    const r = await page.evaluate(() => { const card = document.querySelector('.hm-crs-certificate').getBoundingClientRect(); const p = document.querySelector('.hm-crs-certificate p'); const range = document.createRange(); range.selectNodeContents(p); const t = range.getBoundingClientRect(); return { cardR: card.right - 24, textR: t.right }; });
    ok(r.textR <= r.cardR + 1, `UX-5: name text right edge ${Math.round(r.textR)} is past the card padding edge ${Math.round(r.cardR)}`);
  }
  await page.close();
}
await browser.close();
if (fails.length) { console.error(fails.join('\n')); process.exit(1); }
console.log('ok   test-courses-ux');
