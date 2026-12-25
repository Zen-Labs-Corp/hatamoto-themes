/* Brief steps: a form whose first field is a heading and that has two or more headings becomes one step per heading, with Back and Next. Without script it stays one page and submits. */
(function () {
  var HEAD = 'hm-form__field--heading';
  document.querySelectorAll('form.hm-form').forEach(function (form) {
    // Not form.children: a field named "children" (a form control) shadows that property on a form.
    var kids = form.querySelectorAll(':scope > *');
    var fields = Array.prototype.filter.call(kids, function (n) { return n.classList.contains('hm-form__field'); });
    var heads = fields.filter(function (n) { return n.classList.contains(HEAD); });
    if (heads.length < 2 || fields[0] !== heads[0]) return;

    var steps = [], cur = null;
    fields.forEach(function (f) {
      if (f.classList.contains(HEAD)) {
        cur = document.createElement('div');
        cur.className = 'mu-steps__step';
        f.before(cur);
        steps.push(cur);
      }
      cur.appendChild(f);
    });
    form.classList.add('mu-steps');

    var last = steps.length - 1, at = 0;
    var finals = Array.prototype.filter.call(kids, function (n) {
      return n.classList.contains('hm-form__submit') || n.classList.contains('hm-form__captcha');
    });

    var count = document.createElement('p');
    count.className = 'mu-steps__count';
    count.setAttribute('aria-live', 'polite');
    steps[0].before(count);

    var nav = document.createElement('div');
    nav.className = 'mu-steps__nav';
    var back = document.createElement('button');
    back.type = 'button';
    back.className = 'hm-btn mu-steps__back';
    back.textContent = 'Back';
    var next = document.createElement('button');
    next.type = 'button';
    next.className = 'hm-btn mu-steps__next';
    next.textContent = 'Next';
    nav.appendChild(back);
    nav.appendChild(next);
    steps[last].after(nav);

    // Centre the field so it is neither under the sticky header nor at the very edge of the viewport. scrollIntoView is instant by default (reduced motion).
    function reveal(el) { if (el && el.scrollIntoView) el.scrollIntoView({ block: 'center' }); }

    function headingOf(i) { return steps[i].querySelector('.hm-form__heading'); }

    function show(i, focus) {
      at = i;
      steps.forEach(function (s, j) { s.hidden = j !== i; });
      back.hidden = i === 0;
      next.hidden = i === last;
      finals.forEach(function (n) { n.hidden = i !== last; });
      var h = headingOf(i);
      count.textContent = 'Step ' + (i + 1) + ' of ' + steps.length + (h ? ' \u00b7 ' + h.textContent : '');
      if (focus && h) { h.tabIndex = -1; h.focus(); }
    }

    function valid(i) {
      var controls = steps[i].querySelectorAll('input, select, textarea');
      for (var k = 0; k < controls.length; k++) {
        var c = controls[k];
        if (c.type === 'hidden' || c.disabled || c.closest('[hidden]')) continue;
        if (!c.checkValidity()) { reveal(c); c.reportValidity(); return false; }
      }
      return true;
    }

    function stepOf(el) {
      for (var i = 0; i < steps.length; i++) if (steps[i].contains(el)) return i;
      return -1;
    }

    // Shows the step holding the first visible server or field error and focuses its field.
    function jump(focus) {
      var errs = form.querySelectorAll('[data-hm-error-for]:not([hidden]), [aria-invalid="true"]');
      for (var k = 0; k < errs.length; k++) {
        var i = stepOf(errs[k]);
        if (i < 0 || errs[k].closest('[hidden]:not(.mu-steps__step)')) continue;
        if (i === at && !steps[i].hidden) return;
        show(i, false);
        var f = errs[k].matches('[aria-invalid="true"]') ? errs[k] : form.querySelector('[name="' + errs[k].getAttribute('data-hm-error-for') + '"]');
        if (focus && f) { reveal(f); f.focus({ preventScroll: true }); }
        return;
      }
    }

    next.addEventListener('click', function () { if (valid(at)) show(at + 1, true); });
    back.addEventListener('click', function () { show(at - 1, true); });

    // Capture phase: runs before the core submit handler.
    form.addEventListener('submit', function (e) {
      if (at !== last) {
        e.preventDefault();
        e.stopImmediatePropagation();
        if (valid(at)) show(at + 1, true);
      } else if (!valid(at)) {
        e.preventDefault();
        e.stopImmediatePropagation();
      }
    }, true);

    new MutationObserver(function (list) {
      for (var k = 0; k < list.length; k++) {
        var t = list[k].target;
        if (t.matches && t.matches('[data-hm-error-for], [aria-invalid]')) { jump(true); return; }
      }
    }).observe(form, { subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-invalid'] });

    show(0, false);
    jump(false);
  });
})();
