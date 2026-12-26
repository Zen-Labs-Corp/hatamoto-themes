/* Price tables wider than the screen (quotes plugin price grid): make the scroll box reachable by keyboard,
   name it and say that it scrolls. Without JavaScript the CSS edge shadows still show it. */
(function () {
  var boxes = document.querySelectorAll('.hm-quotes-pricegrid');
  if (!boxes.length) return;
  var mine = [];
  function set(box) {
    var own = mine.indexOf(box) !== -1; // attributes we added, so we never strip the plugin's own
    var over = box.scrollWidth > box.clientWidth + 1;
    var prev = box.previousElementSibling;
    var hint = prev && prev.classList.contains('yg-scroll-hint') ? prev : null;
    if (over && !own && !box.hasAttribute('tabindex') && !box.hasAttribute('role')) {
      box.setAttribute('tabindex', '0');
      box.setAttribute('role', 'region');
      box.setAttribute('aria-label', 'Prices, scroll sideways to see every day');
      mine.push(box);
    } else if (!over && own) {
      box.removeAttribute('tabindex');
      box.removeAttribute('role');
      box.removeAttribute('aria-label');
      mine.splice(mine.indexOf(box), 1);
    }
    if (over && !hint) {
      hint = document.createElement('p');
      hint.className = 'yg-scroll-hint';
      hint.setAttribute('aria-hidden', 'true');
      hint.textContent = 'Scroll sideways to see every day \u2192';
      box.parentNode.insertBefore(hint, box);
    }
    if (hint) hint.hidden = !over;
  }
  function all() { for (var i = 0; i < boxes.length; i++) set(boxes[i]); }
  all();
  if ('ResizeObserver' in window) {
    var ro = new ResizeObserver(all);
    for (var k = 0; k < boxes.length; k++) ro.observe(boxes[k]);
  } else {
    window.addEventListener('resize', all);
  }
})();
