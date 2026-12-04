/* Runs in <head> before the first paint, so there is no flash of the wrong
   colour mode. Without it the page uses the owner's setting, already on <html>. */
(function () {
  var r = document.documentElement;
  r.setAttribute('data-ik-js', ''); /* from here on only data-theme decides, the no-JS CSS steps aside */
  try {
    var m = localStorage.getItem('hm-theme'); /* the engine toggle's key (hm.js) */
    var mode = r.getAttribute('data-ik-mode');
    if (m === 'dark' || (!m && (mode === 'dark' || (mode === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches)))) {
      r.setAttribute('data-theme', 'dark');
    }
  } catch (e) { /* storage blocked: the owner's default stays */ }
})();
