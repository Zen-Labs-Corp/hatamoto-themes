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
