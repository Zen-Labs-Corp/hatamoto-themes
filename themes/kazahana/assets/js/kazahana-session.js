/* Swaps the header's signed-out links for the reader's name, Saved posts and
   Sign out when the members plugin says a reader is signed in. The page is
   shared-cached, so this asks /p/members/session (private, no-store). Any
   error, a 404 or bad JSON leaves the signed-out links; without JavaScript
   they stay too. */
(function () {
  var h = document.querySelector('[data-kz-session]');
  if (!h || !window.fetch) return;
  /* a same-origin path only: not //host, not /\host, no scheme, no whitespace or control character */
  function path(u) { return typeof u === 'string' && /^\/(?![\/\\])[^\s\x00-\x1f]*$/.test(u); }
  var url = h.getAttribute('data-kz-session');
  if (!path(url)) return;
  function chip(text, href) {
    var a = document.createElement('a');
    a.className = 'kz-chip';
    a.href = href;
    a.textContent = text;
    if (location.pathname === href) a.setAttribute('aria-current', 'page');
    return a;
  }
  function apply(s) {
    if (!s || s.signed_in !== true) return;
    var acc = path(s.account_url) ? s.account_url : '/account';
    var out = path(s.signout_url) ? s.signout_url : acc;
    var saved = path(s.saved_url) ? s.saved_url : acc;
    var name = typeof s.name === 'string' ? s.name.replace(/\s+/g, ' ').trim() : '';
    name = Array.from(name).slice(0, 60).join('');
    var a = document.querySelector('[data-kz-signin]');
    if (a) { a.textContent = name || 'Account'; a.href = acc; if (name) { a.title = name; a.setAttribute('aria-label', 'Account (' + name + ')'); } }
    var l = document.querySelector('[data-kz-reader-label]');
    if (l) l.textContent = name ? 'Signed in as ' + name : 'Signed in';
    var n = document.querySelector('[data-kz-reader]');
    if (n) {
      while (n.firstChild) n.removeChild(n.firstChild);
      n.appendChild(chip('Account', acc));
      n.appendChild(chip('Saved posts', saved));
      n.appendChild(chip('Sign out', out));
    }
  }
  try {
    fetch(url, { credentials: 'same-origin', cache: 'no-store', headers: { Accept: 'application/json' } })
      .then(function (r) { if (!r.ok) throw new Error('session ' + r.status); return r.json(); })
      .then(apply)
      .catch(function () { /* stay signed out */ });
  } catch (e) { /* stay signed out */ }
})();
