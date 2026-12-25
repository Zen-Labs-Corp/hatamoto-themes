/* Small interface behaviour. Each block is independent and everything works without it: the menu is a plain <details>, the colour mode follows the owner's setting. */

/* Colour mode toggle. The label stays "Dark mode" and aria-pressed carries the state (the engine's own toggle rewrites the label on every click). Same storage key as the engine and murasaki-head.js. */
(function () {
  var b = document.querySelector('[data-mu-mode-toggle]');
  if (!b) return;
  var root = document.documentElement;
  function sync() { b.setAttribute('aria-pressed', root.getAttribute('data-theme') === 'dark' ? 'true' : 'false'); }
  b.hidden = false;
  sync();
  b.addEventListener('click', function () {
    var dark = root.getAttribute('data-theme') !== 'dark';
    root.setAttribute('data-theme', dark ? 'dark' : 'light');
    try { localStorage.setItem('hm-theme', dark ? 'dark' : 'light'); } catch (e) { /* not remembered */ }
    sync();
  });
})();

/* Mobile menu: Escape closes it and returns focus to the button; Tab stays inside the summary and the panel while it is open. */
(function () {
  var d = document.querySelector('details.mu-menu');
  if (!d) return;
  var s = d.querySelector('summary'), p = d.querySelector('.mu-menu__panel');
  if (!s || !p) return;
  d.addEventListener('keydown', function (e) {
    if (!d.open) return;
    if (e.key === 'Escape') { d.open = false; s.focus(); return; }
    if (e.key !== 'Tab') return;
    var f = p.querySelectorAll('a[href], button:not([disabled]), input:not([disabled]), select, textarea, [tabindex]:not([tabindex="-1"])');
    var last = f[f.length - 1];
    if (!last) return;
    if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); s.focus(); }
    else if (e.shiftKey && document.activeElement === s) { e.preventDefault(); last.focus(); }
  });
  var mq = window.matchMedia('(max-width: 56rem)');
  mq.addEventListener('change', function () { if (!mq.matches) d.open = false; });
})();

/* A table that scrolls sideways can be reached by keyboard: it becomes focusable only while it overflows. */
(function () {
  var ts = document.querySelectorAll('.hm-content__body table, .hm-prose table, .hm-entry table, .mu-fees table');
  if (!ts.length) return;
  function update() {
    ts.forEach(function (t) {
      if (t.scrollWidth > t.clientWidth) t.tabIndex = 0; else t.removeAttribute('tabindex');
    });
  }
  update();
  window.addEventListener('resize', update);
})();
