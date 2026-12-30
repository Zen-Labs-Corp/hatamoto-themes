/* Hinata dealer enhancements. Narrows a model list to the chosen make (the theme's search card and the
   listings search form) and lets "Book a test drive" links tick the matching enquiry kind. It also adds autofill hints
   (autocomplete name, email, tel) to enquiry form fields that have none. Everything works without it:
   the model list is grouped by make, and the search form narrows after submit. */
(function () {
  function narrow(make, model) {
    var v = make.value, opts = model.querySelectorAll('option[data-parent], option[data-hin-make]');
    if (!opts.length) return;
    opts.forEach(function (o) {
      var p = o.getAttribute('data-parent') || o.getAttribute('data-hin-make');
      var ok = !v || p === v;
      o.hidden = !ok;
      o.disabled = !ok;
      if (!ok && o.selected) model.value = '';
    });
    model.querySelectorAll('optgroup[data-hin-make]').forEach(function (g) {
      g.hidden = !!v && g.getAttribute('data-hin-make') !== v;
    });
    if (v) model.disabled = false;
  }
  document.querySelectorAll('form').forEach(function (f) {
    var make = f.querySelector('select[name="f1"]'), model = f.querySelector('select[name="f2"]');
    if (!make || !model) return;
    make.addEventListener('change', function () { narrow(make, model); });
    narrow(make, model);
  });
  document.querySelectorAll('a[data-hin-kind]').forEach(function (a) {
    a.addEventListener('click', function () {
      var r = document.querySelector('input[name="kind"][value="' + a.getAttribute('data-hin-kind') + '"]');
      if (r) { r.checked = true; r.dispatchEvent(new Event('change', { bubbles: true })); }
    });
  });
  var ac = { name: 'name', email: 'email', phone: 'tel' };
  document.querySelectorAll('.hm-form input[name="name"], .hm-form input[name="email"], .hm-form input[name="phone"]').forEach(function (el) {
    if (!el.hasAttribute('autocomplete')) el.setAttribute('autocomplete', ac[el.name]);
  });
})();
