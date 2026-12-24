/* Closed roles: reveals [data-mu-closes="YYYY-MM-DD"] elements whose date is before the visitor's local date, and removes the Apply link on a role page. All copy lives in the templates; without script the Apply link stays. The script is not deferred so it acts before the first paint. */
(function () {
  var els = document.querySelectorAll('[data-mu-closes]');
  if (!els.length) return;
  var d = new Date(), p = function (n) { return (n < 10 ? '0' : '') + n; };
  var today = d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
  var closed = false;
  els.forEach(function (el) {
    var v = el.getAttribute('data-mu-closes');
    if (/^\d{4}-\d{2}-\d{2}$/.test(v) && v < today) {
      el.hidden = false;
      if (el.closest('.mu-job')) closed = true;
    }
  });
  if (closed) document.querySelectorAll('.mu-job__apply').forEach(function (n) {
    var note = document.querySelector('.mu-job__closed');
    if (note && n.contains(document.activeElement)) { note.tabIndex = -1; note.focus(); }
    n.remove();
  });
})();
