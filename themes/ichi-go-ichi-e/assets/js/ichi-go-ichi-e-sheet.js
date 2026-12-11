/* The phone filter sheet. Without this file the sheet works as plain links:
   "Filter and sort" goes to #filter, "Close" goes to #ig-results. With it, the
   open sheet also holds focus (the page behind is inert), closes on Escape and
   hands focus back to the "Filter and sort" button. */
(function () {
  var sheet = document.getElementById('filter');
  var opener = document.querySelector('.ig-filterbtn');
  var close = sheet && sheet.querySelector('.ig-filters__close');
  var phone = window.matchMedia('(max-width: 1080px)');
  var held = [];
  if (!sheet || !opener || !close) return;

  function hold() {
    /* everything outside the sheet: the siblings of the sheet and of each ancestor */
    for (var n = sheet; n.parentNode && n !== document.body; n = n.parentNode) {
      Array.prototype.forEach.call(n.parentNode.children, function (el) {
        if (el !== n && !el.inert && el.tagName !== 'SCRIPT') { el.inert = true; held.push(el); }
      });
    }
    sheet.setAttribute('role', 'dialog');
    sheet.setAttribute('aria-modal', 'true');
    close.focus();
  }
  function release(refocus) {
    held.forEach(function (el) { el.inert = false; });
    held = [];
    sheet.removeAttribute('role');
    sheet.removeAttribute('aria-modal');
    if (refocus) opener.focus();
  }
  function sync(refocus) {
    var open = location.hash === '#filter' && phone.matches;
    if (open && !held.length) hold();
    else if (!open && held.length) release(refocus);
  }

  window.addEventListener('hashchange', function () { sync(true); });
  phone.addEventListener('change', function () { sync(false); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && held.length) { e.preventDefault(); close.click(); }
  });
  /* :target applies only once the page has loaded, and focus needs the sheet shown */
  if (document.readyState === 'complete') sync(false);
  else window.addEventListener('load', function () { sync(false); });
})();
