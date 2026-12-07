(function () {
var d = document, r = d.documentElement, mq = matchMedia('(prefers-color-scheme: dark)'), O = ['light', 'system', 'dark'], P, E = ['pointerdown', 'pointermove', 'wheel', 'touchstart', 'keydown', 'focusin'];
var $ = function (s) { return d.querySelector(s); }, $$ = function (s) { return [].slice.call(d.querySelectorAll(s)); }, A = 'getAttribute';
$$('[data-kw-js][hidden]').forEach(function (e) { e.hidden = false; });
function cur() { try { return localStorage.getItem('hm-theme') || 'system'; } catch (e) { return 'system'; } }
function paint(v) {
var k = r[A]('data-kw-mode'), n = O[(O.indexOf(v) + 1) % 3];
if (v === 'dark' || (v === 'system' && (k === 'dark' || (k === 'auto' && mq.matches)))) r.setAttribute('data-theme', 'dark'); else r.removeAttribute('data-theme');
$$('[data-kw-mode-set]').forEach(function (b) { b.setAttribute('aria-pressed', b[A]('data-kw-mode-set') === v); });
$$('[data-kw-mode-cycle]').forEach(function (b) { b.setAttribute('aria-label', 'Switch to ' + n); b.setAttribute('data-kw-now', v); });
}
paint(cur());
mq.addEventListener('change', function () { if (cur() === 'system') paint('system'); });
d.addEventListener('click', function (e) {
var s = e.target.closest('[data-kw-mode-set],[data-kw-mode-cycle]'), v;
if (!s) return;
v = s[A]('data-kw-mode-set') || O[(O.indexOf(cur()) + 1) % 3];
try { v === 'system' ? localStorage.removeItem('hm-theme') : localStorage.setItem('hm-theme', v); } catch (x) {}
paint(v);
});
function save(t) { try { sessionStorage.setItem('kw-dt', t); } catch (e) {} }
function apply(j) {
var n = j.feedback.retention_days;
r.setAttribute('data-doc-tools', '1');
if (n > 0 && n % 1 === 0) $$('[data-kw-retention]').forEach(function (e) { e.textContent = n; });
if (j.feedback.comment === false) $$('.kw-fb details').forEach(function (e) { e.hidden = true; });
}
function dt() {
return P || (P = new Promise(function (ok) {
var c = null;
try { c = sessionStorage.getItem('kw-dt'); } catch (e) {}
if (c === '0') return ok(false);
if (c) try { apply(JSON.parse(c)); return ok(true); } catch (e) {}
fetch('/p/doc-tools/ping', { credentials: 'same-origin' }).then(function (x) {
if (x.status !== 200) throw 0;
return x.json();
}).then(function (j) {
if (!j || !j.feedback || typeof j.feedback !== 'object') throw 0;
save(JSON.stringify(j)); apply(j); ok(true);
}).catch(function () { save('0'); ok(false); });
}));
}
function go() { E.forEach(function (e) { removeEventListener(e, go); }); dt(); }
try { if (sessionStorage.getItem('kw-dt')) dt(); } catch (e) {}
E.forEach(function (e) { addEventListener(e, go, { once: true, passive: true }); });
})();
