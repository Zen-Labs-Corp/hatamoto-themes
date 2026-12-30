/* The plan comparison table scrolls sideways on narrow screens. While it
   overflows it becomes keyboard focusable and is named by its heading; when it
   fits it is plain markup again. Without JavaScript the table still scrolls. */
(function () {
  var boxes = document.querySelectorAll('.hm-pricing__matrix');
  if (!boxes.length) return;
  function update() {
    boxes.forEach(function (b, i) {
      var h = b.querySelector('.hm-pricing__matrix-heading');
      if (b.scrollWidth > b.clientWidth && h) {
        if (!h.id) h.id = 'ks-matrix-heading-' + i;
        b.tabIndex = 0;
        b.setAttribute('role', 'region');
        b.setAttribute('aria-labelledby', h.id);
      } else {
        b.removeAttribute('tabindex');
        b.removeAttribute('role');
        b.removeAttribute('aria-labelledby');
      }
    });
  }
  update();
  window.addEventListener('resize', update);
  window.addEventListener('load', update);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(update);
})();
