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
  p.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (a && a.getAttribute('href').indexOf('#') !== -1 && a.hash && a.pathname === location.pathname) d.open = false;
  });
  var mq = window.matchMedia('(max-width: 56rem)');
  mq.addEventListener('change', function () { if (!mq.matches) d.open = false; });
})();

/* A table that scrolls sideways can be reached by keyboard: it becomes focusable, and named, only while it overflows. role="table" is explicit because display:block on a table can drop its semantics in some browsers. */
(function () {
  var ts = document.querySelectorAll('.hm-content__body table, .hm-prose table, .hm-entry table, .mu-fees table');
  if (!ts.length) return;
  ts.forEach(function (t) { t.setAttribute('role', 'table'); });
  function update() {
    ts.forEach(function (t) {
      if (t.scrollWidth > t.clientWidth) {
        var c = t.querySelector('caption');
        t.tabIndex = 0;
        if (!t.hasAttribute('aria-label') || t.hasAttribute('data-mu-named')) {
          t.setAttribute('aria-label', (c && c.textContent.trim()) || 'Table');
          t.setAttribute('data-mu-named', '');
        }
      } else {
        t.removeAttribute('tabindex');
        if (t.hasAttribute('data-mu-named')) { t.removeAttribute('aria-label'); t.removeAttribute('data-mu-named'); }
      }
    });
  }
  update();
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
  if (window.ResizeObserver) { var ro = new ResizeObserver(update); ts.forEach(function (t) { ro.observe(t); }); }
})();
