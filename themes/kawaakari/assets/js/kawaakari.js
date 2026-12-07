(function () {
var d = document, r = d.documentElement, mq = matchMedia('(prefers-color-scheme: dark)'), O = ['light', 'system', 'dark'], P, G = 'getAttribute', S = 'setAttribute';
var $ = s => d.querySelector(s), $$ = (s, f) => d.querySelectorAll(s).forEach(f), mk = (t, o) => Object.assign(d.createElement(t), o);
$$('[data-kw-js][hidden]', e => e.hidden = false);
function cur() { try { return localStorage.getItem('hm-theme') || 'system'; } catch (e) { return 'system'; } }
function paint(v) {
var k = r[G]('data-kw-mode'), n = O[(O.indexOf(v) + 1) % 3];
if (v === 'dark' || (v === 'system' && (k === 'dark' || (k === 'auto' && mq.matches)))) r[S]('data-theme', 'dark'); else r.removeAttribute('data-theme');
$$('[data-kw-mode-set]', b => b[S]('aria-pressed', b[G]('data-kw-mode-set') === v));
$$('[data-kw-mode-cycle]', b => { b[S]('aria-label', 'Switch to ' + n); b[S]('data-kw-now', v); });
}
paint(cur());
mq.addEventListener('change', () => cur() === 'system' && paint('system'));
d.addEventListener('click', e => {
var s = e.target.closest('[data-kw-mode-set],[data-kw-mode-cycle]'), v;
if (!s) return;
v = s[G]('data-kw-mode-set') || O[(O.indexOf(cur()) + 1) % 3];
try { v === 'system' ? localStorage.removeItem('hm-theme') : localStorage.setItem('hm-theme', v); } catch (x) {}
paint(v);
});
function save(t) { try { sessionStorage.setItem('kw-dt', t); } catch (e) {} }
function apply(j) {
var n = j.feedback.retention_days;
r[S]('data-doc-tools', '1');
if (n > 0 && n % 1 === 0) $$('[data-kw-retention]', e => e.textContent = n);
if (j.feedback.comment === false) $$('.kw-fb details', e => e.hidden = true);
}
function dt() {
return P || (P = new Promise(ok => {
var c;
try { c = sessionStorage.getItem('kw-dt'); } catch (e) {}
if (c === '0') return ok(false);
if (c) try { apply(JSON.parse(c)); return ok(true); } catch (e) {}
fetch('/p/doc-tools/ping', { credentials: 'same-origin' }).then(x => { if (x.status !== 200) throw 0; return x.json(); }).then(j => {
if (Object(j.feedback) !== j.feedback) throw 0;
save(JSON.stringify(j)); apply(j); ok(true);
}).catch(() => { save('0'); ok(false); });
}));
}
function go() { E.forEach(e => removeEventListener(e, go)); dt(); }
var E = ['pointerdown', 'pointermove', 'wheel', 'touchstart', 'keydown', 'focusin'];
try { if (sessionStorage.getItem('kw-dt')) dt(); } catch (e) {}
E.forEach(e => addEventListener(e, go, { once: true, passive: true }));
$$('.kw-prose pre>code', c => {
var p = c.parentNode, f = p.parentNode, l = (c.className.match(/language-(\w+)/) || [])[1], b = f.classList.contains('hm-code') && f.querySelector('.hm-code__title'), k;
if (!b) p.before(b = mk('div'));
b.classList.add('kw-codebar');
if (l) b.append(mk('span', { className: 'kw-codebar__lang', textContent: l }));
if (navigator.clipboard) b.append(k = mk('button', { type: 'button', className: 'kw-codebar__copy', textContent: 'Copy', onclick: () => navigator.clipboard.writeText(c.innerText).then(() => { k.textContent = 'Copied'; setTimeout(() => k.textContent = 'Copy', 1500); }, () => {}) }));
});
$$('.kw-prose h2[id],.kw-prose h3[id]', h => { var a = mk('a', { className: 'kw-anchor', href: '#' + h.id, textContent: '#' }); a[S]('aria-label', 'Link to this section'); h.append(a); });
function spy() {
var id;
$$('.kw-prose h2[id],.kw-prose h3[id]', h => { if (h.getBoundingClientRect().top <= 110) id = h.id; });
$$('.kw-doc__toc a,.kw-mbar a', a => a.hash === '#' + id ? a[S]('aria-current', 'true') : a.removeAttribute('aria-current'));
}
if ($('.kw-doc__toc')) { addEventListener('scroll', spy, { passive: true }); spy(); }
})();
