/* The product photos swipe sideways on phones. The gallery is keyboard
   focusable only while it really scrolls; on desktop it is a plain grid. */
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
