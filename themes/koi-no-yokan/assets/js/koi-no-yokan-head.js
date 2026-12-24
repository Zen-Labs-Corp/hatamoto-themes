/* Runs in <head> before the first paint, so there is no flash of the wrong
   colour mode. Without it the page uses the owner's setting, already on <html>. */
(function () {
  var r = document.documentElement;
  r.setAttribute('data-kn-js', ''); /* with JS, data-theme alone decides */
  var mode = r.getAttribute('data-kn-mode');
  var m = null;
  try { m = localStorage.getItem('hm-theme'); } catch (e) { /* storage blocked */ } /* the engine toggle's key (hm.js) */
  var dark = m ? m === 'dark' : (mode === 'dark' || (mode === 'auto' && window.matchMedia('(prefers-color-scheme: dark)').matches));
  if (dark) { r.setAttribute('data-theme', 'dark'); }
})();
