/* Hearth: testimonial tabs and the active item of a post's table of contents. Without JS every quote stays visible, stacked;
   with it the quotes become a tablist (arrow keys, Home, End). */
(function () {
  'use strict';
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  $$('[data-ht-tabs]').forEach(function (box) {
    var tabs = $$('[role="tab"]', box), panels = $$('[role="tabpanel"]', box);
    if (tabs.length < 2 || tabs.length !== panels.length) return;
    function show(i, focus) {
      tabs.forEach(function (t, j) {
        var on = i === j;
        t.setAttribute('aria-selected', on ? 'true' : 'false');
        t.tabIndex = on ? 0 : -1;
        panels[j].hidden = !on;
      });
      if (focus) tabs[i].focus();
    }
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { show(i, false); });
      t.addEventListener('keydown', function (e) {
        var n = e.key === 'ArrowRight' ? i + 1 : e.key === 'ArrowLeft' ? i - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? tabs.length - 1 : null;
        if (n === null) return;
        e.preventDefault();
        show((n + tabs.length) % tabs.length, true);
      });
    });
    $$('[data-ht-js][hidden]', box).forEach(function (el) { el.hidden = false; });
    show(0, false);
  });
  // "On this page": mark the link of the heading being read (aria-current).
  var toc = $$('.ht-toc a[href^="#"]');
  if (toc.length && 'IntersectionObserver' in window) {
    var heads = toc.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
    var mark = function (i) { toc.forEach(function (a, j) { if (i === j) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    var seen = {};
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { seen[heads.indexOf(e.target)] = e.isIntersecting; });
      for (var i = 0; i < heads.length; i++) if (seen[i]) return mark(i);
    }, { rootMargin: '-72px 0px -60% 0px' });
    heads.forEach(function (h) { if (h) io.observe(h); });
    mark(0);
  }
  // Anchor bar: underline the tab of the section being read (aria-current).
  var tabs = $$('.ht-anchors__tab[href^="#"]');
  if (tabs.length && 'IntersectionObserver' in window) {
    var secs = tabs.map(function (a) { return document.getElementById(decodeURIComponent(a.getAttribute('href').slice(1))); });
    var on = function (i) { tabs.forEach(function (a, j) { if (i === j) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); }); };
    var vis = {};
    var io2 = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { vis[secs.indexOf(e.target)] = e.isIntersecting; });
      for (var i = 0; i < secs.length; i++) if (vis[i]) return on(i);
    }, { rootMargin: '-112px 0px -55% 0px' });
    secs.forEach(function (s) { if (s) io2.observe(s); });
    on(0);
  }
})();
