/* The product photos swipe sideways on phones. The markup keeps tabindex="0" so
   keyboard users can scroll it without JS; this drops it while the gallery fits. */
(function () {
  var g = document.querySelector('.ig-gallery');
  if (!g) return;
  function update() {
    if (g.scrollWidth > g.clientWidth) g.tabIndex = 0;
    else g.removeAttribute('tabindex');
  }
  update();
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
})();
