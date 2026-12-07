/* Blocking, before first paint: colour mode (no flash) and the cached docs-tools flag. */
(function () {
  var r = document.documentElement;
  try {
    var m = localStorage.getItem('hm-theme'), k = r.getAttribute('data-kw-mode');
    var q = matchMedia('(prefers-color-scheme: dark)').matches, d = m === 'dark' || (m === 'system' ? q : !m && (k === 'dark' || (k === 'auto' && q)));
    if (m === 'light') d = false;
    if (d) r.setAttribute('data-theme', 'dark'); else r.removeAttribute('data-theme');
    var t = sessionStorage.getItem('kw-dt');
    if (t && t !== '0') r.setAttribute('data-doc-tools', '1');
  } catch (e) {}
})();
