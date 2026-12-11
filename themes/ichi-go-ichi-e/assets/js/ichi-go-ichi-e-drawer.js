/* The cart drawer. Without this file the Cart links go to the cart page. With it, and only when the
   cart plugin is installed (its stylesheet is on the page), the header shows the number of items and
   the Cart links open a drawer: lines, subtotal, Check out and View cart. The drawer reads
   GET /p/cart/summary only, writes text only and changes nothing in the cart. */
(function () {
  if (!document.querySelector('link[href*="/p/cart/assets/"]') || !window.fetch || !window.HTMLDialogElement) return;
  var header = document.querySelector('.ig-header');
  var dlg, opener;
  if (!header) return;

  function links() {
    return Array.prototype.filter.call(header.querySelectorAll('a[href]'), function (a) {
      return a.origin === location.origin && /\/cart\/?$/.test(a.pathname);
    });
  }
  function shown(e) {
    return !!e && (e.checkVisibility ? e.checkVisibility() : !!e.offsetParent);
  }
  function get() {
    return fetch('/p/cart/summary', { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('summary'); return r.json(); })
      .then(function (d) {
        if (!d || typeof d.count !== 'number' || !Array.isArray(d.lines)) throw new Error('summary');
        return d;
      });
  }
  function count(d) {
    links().forEach(function (a) {
      var c = a.querySelector('.ig-count');
      if (!c) { c = document.createElement('span'); c.className = 'ig-count'; a.appendChild(document.createTextNode(' ')); a.appendChild(c); }
      c.textContent = d.count > 0 ? String(d.count) : '';
      c.hidden = !(d.count > 0);
      // Menu links keep their own text as the name (the digit is read after it); only the
      // icon button, which has no text, gets a name: the menu item's label, then the count.
      if (a.classList.contains('ig-cartbtn')) {
        var n = a.getAttribute('data-name') || 'Cart';
        a.setAttribute('aria-label', d.count > 0 ? n + ', ' + d.count : n);
      }
    });
  }
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = String(text);
    return e;
  }
  function ticket(label, value, cls) {
    var p = el('p', 'ig-drawer__ticket' + (cls ? ' ' + cls : ''));
    p.appendChild(el('span', 'ig-drawer__name', label));
    p.appendChild(el('span', 'ig-drawer__dots'));
    p.appendChild(el('span', 'ig-drawer__price', value));
    return p;
  }
  function build() {
    dlg = el('dialog', 'ig-drawer');
    dlg.setAttribute('aria-labelledby', 'ig-drawer-title');
    var head = el('div', 'ig-drawer__head');
    head.appendChild(el('h2', null, 'Your cart')).id = 'ig-drawer-title';
    head.appendChild(el('span', 'ig-drawer__count'));
    var x = el('button', 'ig-iconbtn ig-drawer__close');
    x.type = 'button';
    x.setAttribute('aria-label', 'Close');
    var svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 24 24'); svg.setAttribute('fill', 'none');
    svg.setAttribute('stroke', 'currentColor'); svg.setAttribute('stroke-width', '1.6');
    svg.setAttribute('aria-hidden', 'true');
    var path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
    path.setAttribute('d', 'M5 5l14 14M19 5L5 19');
    svg.appendChild(path);
    x.appendChild(svg);
    x.addEventListener('click', function () { dlg.close(); });
    head.appendChild(x);
    dlg.appendChild(head);
    dlg.appendChild(el('div', 'ig-drawer__body'));
    dlg.addEventListener('close', function () {
      var btn = header.querySelector('.ig-cartbtn');
      var t = shown(opener) ? opener : shown(btn) ? btn : header.querySelector('.ig-menu > summary');
      if (t) t.focus();
    });
    dlg.addEventListener('click', function (e) { if (e.target === dlg) dlg.close(); });
    document.body.appendChild(dlg);
  }
  function fill(d, base) {
    var body = dlg.querySelector('.ig-drawer__body');
    body.replaceChildren();
    dlg.querySelector('.ig-drawer__count').textContent = d.count > 0 ? d.count + (d.count === 1 ? ' item' : ' items') : '';
    var foot = el('div', 'ig-drawer__foot');
    if (!d.lines.length) {
      body.appendChild(el('p', 'ig-drawer__empty', 'Your cart is empty.'));
    } else {
      var ul = el('ul', 'ig-drawer__lines');
      d.lines.forEach(function (l) {
        var li = el('li', 'ig-drawer__line');
        li.appendChild(ticket(l.title, l.price_text));
        var meta = (l.variant_label ? l.variant_label + ' · ' : '') + 'Qty ' + l.qty;
        li.appendChild(el('p', 'ig-drawer__meta', meta));
        ul.appendChild(li);
      });
      body.appendChild(ul);
      foot.appendChild(ticket('Subtotal', d.subtotal_text, 'ig-drawer__sum'));
      foot.appendChild(el('p', 'ig-drawer__note', 'Delivery and codes are worked out in the cart.'));
      var go = el('a', 'ig-drawer__go', 'Check out');
      go.href = base + '/checkout';
      foot.appendChild(go);
    }
    var view = el('a', 'ig-drawer__view', 'View cart');
    view.href = base + '/cart';
    foot.appendChild(view);
    body.appendChild(foot);
  }

  get().then(count, function () {});
  header.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href]');
    if (!a || links().indexOf(a) < 0 || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (/\/(cart|checkout)\/?$/.test(location.pathname)) return;
    e.preventDefault();
    opener = a;
    var base = a.pathname.replace(/\/cart\/?$/, '');
    get().then(function (d) {
      count(d);
      if (!dlg) build();
      fill(d, base);
      var m = a.closest('details[open]');
      if (m) m.removeAttribute('open');
      dlg.showModal();
      dlg.querySelector('.ig-drawer__close').focus();
    }, function () { location.href = a.href; });
  });
})();
