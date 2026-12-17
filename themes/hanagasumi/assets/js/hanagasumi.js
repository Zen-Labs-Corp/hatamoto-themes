/* Hanagasumi: progressive enhancement. Every page works without this file; it adds the
   story rail arrows and marks, topic filters, the archive view switch, reveal on scroll,
   the sticky header state, the reading bar and the contents spy. No dependencies, no
   globals, no network. */
(function () {
  'use strict';
  var doc = document;
  var $ = function (s, r) { return (r || doc).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || doc).querySelectorAll(s)); };

  var root = doc.documentElement;
  var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (n, lo, hi) { return Math.min(Math.max(n, lo), hi); };
  /* one frame-throttled passive scroll hook */
  var onScroll = function (fn) {
    var busy = false;
    var run = function () { busy = false; fn(); };
    window.addEventListener('scroll', function () { if (!busy) { busy = true; window.requestAnimationFrame(run); } }, { passive: true });
    window.addEventListener('resize', function () { if (!busy) { busy = true; window.requestAnimationFrame(run); } }, { passive: true });
    fn();
  };

  /* JS-only controls: shown once this file runs */
  root.setAttribute('data-hg-js', '');
  $$('[data-hg-js][hidden]').forEach(function (el) { el.hidden = false; });

  /* Escape closes an open submenu (it opens on hover or focus, which a keyboard or
     pointer user could not otherwise dismiss); the next hover or focus reopens it */
  doc.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape') return;
    var item = doc.activeElement && doc.activeElement.closest('.hg-nav__item');
    if (!item || !$('.hg-nav__sub', item)) return;
    item.classList.add('is-dismissed');
    var a = $('a, [tabindex]', item);
    if (a) a.focus();
  });
  doc.addEventListener('focusin', function (e) { var d = $('.is-dismissed'); if (d && d !== e.target.closest('.hg-nav__item')) d.classList.remove('is-dismissed'); });
  doc.addEventListener('mouseover', function (e) { var d = $('.is-dismissed'); if (d && d !== e.target.closest('.hg-nav__item')) d.classList.remove('is-dismissed'); });

  /* ---------------------------------------------------------------- rail */
  var track = $('[data-hg-track]');
  if (track) {
    var stage = track.closest('.hg-rail') || doc;
    var prev = $('[data-hg-prev]', stage), next = $('[data-hg-next]', stage);
    var marks = $$('[data-hg-progress] b', stage);
    var ticking = false;

    var update = function () {
      ticking = false;
      var max = track.scrollWidth - track.clientWidth;
      var at = max > 0 ? Math.min(Math.max(track.scrollLeft / max, 0), 1) : 0;
      var on = Math.round(at * (marks.length - 1));
      marks.forEach(function (m, i) { m.classList.toggle('is-on', i === on); });
      if (prev) prev.disabled = track.scrollLeft <= 1;
      if (next) next.disabled = track.scrollLeft >= max - 1;
    };
    var queue = function () { if (!ticking) { ticking = true; window.requestAnimationFrame(update); } };
    var step = function (dir) {
      var card = track.firstElementChild;
      var w = card ? card.getBoundingClientRect().width + (parseFloat(window.getComputedStyle(track).columnGap) || 20) : track.clientWidth * 0.8;
      track.scrollBy({ left: dir * w, behavior: still ? 'auto' : 'smooth' });
    };

    if (prev) prev.addEventListener('click', function () { step(-1); });
    if (next) next.addEventListener('click', function () { step(1); });
    track.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue, { passive: true });
    update();
  }

  /* ------------------------------------------------------ topic filters */
  var filters = $('[data-hg-filters]');
  var rows = $$('.hg-list > li');
  if (filters && rows.length) {
    /* a chip filters only when a row carries its topic; the others stay plain links to the category page */
    var topics = rows.map(function (li) { return li.getAttribute('data-hg-t') || ''; });
    var chips = $$('a', filters).filter(function (a) {
      var t = a.getAttribute('data-hg-f') || '';
      return t === '' || topics.indexOf(t) !== -1;
    });
    var pick = function (t) {
      chips.forEach(function (a) { a.setAttribute('aria-pressed', String((a.getAttribute('data-hg-f') || '') === t)); });
      rows.forEach(function (li) { li.hidden = t !== '' && li.getAttribute('data-hg-t') !== t; });
    };
    chips.forEach(function (a) {
      a.addEventListener('click', function (e) {
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        pick(a.getAttribute('data-hg-f') || '');
      });
    });
    pick('');
  }

  /* ------------------------------------------------------ reveal on scroll */
  $$('.hg-sech').forEach(function (h) { h.classList.add('hg-rv'); });
  var rv = $$('.hg-rv');
  var show = function (el) { el.classList.add('is-in'); };
  if (rv.length) {
    /* automated browsers (screenshots, checks) never scroll: show everything at once */
    if (!still && !navigator.webdriver && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (list) {
        list.forEach(function (en) { if (en.isIntersecting) { show(en.target); io.unobserve(en.target); } });
      }, { rootMargin: '0px 0px -8% 0px' });
      rv.forEach(function (el) {
        if (el.getBoundingClientRect().top < window.innerHeight) show(el); else io.observe(el);
      });
      /* never leave content hidden: reveal the rest once the page has settled */
      window.addEventListener('load', function () { window.setTimeout(function () { rv.forEach(show); }, 1500); });
    } else {
      rv.forEach(show);
    }
  }

  /* ----------------------------------------------- parallax, header, bar */
  var plx = $$('[data-hg-parallax]');
  var header = $('.hg-header');
  var bar = $('[data-hg-readbar] i');
  var prose0 = $('.hg-prose');
  var tocProg = $('.hg-toc__prog i');
  var toc = $('.hg-toc');
  var links = toc ? $$('a[data-hg-toc]', toc) : [];
  var heads = links.map(function (a) { return doc.getElementById(a.getAttribute('data-hg-toc')); });
  if (plx.length || header || (bar && prose0) || links.length) {
    onScroll(function () {
      var vh = window.innerHeight;
      if (header) header.classList.toggle('is-stuck', window.scrollY > 8);
      if (!still) plx.forEach(function (el) {
        var r = el.parentNode.getBoundingClientRect();
        el.style.setProperty('--hg-py', clamp((r.top - vh / 2) * -0.12, -40, 40) + 'px');
      });
      var p = 0;
      if (prose0) {
        var r2 = prose0.getBoundingClientRect();
        p = clamp((vh * 0.3 - r2.top) / Math.max(r2.height, 1), 0, 1);
      }
      if (bar && prose0) bar.style.transform = 'scaleX(' + p + ')';
      if (links.length) {
        var cur = -1;
        heads.forEach(function (h, i) { if (h && h.getBoundingClientRect().top <= 140) cur = i; });
        links.forEach(function (a, i) {
          a.classList.toggle('is-active', i === cur);
          if (i === cur) a.setAttribute('aria-current', 'location'); else a.removeAttribute('aria-current');
        });
        if (tocProg) tocProg.style.width = Math.round(p * 100) + '%';
      }
    });
  }

  /* ------------------------------------------- archive grid / list switch */
  var seg = $('[data-hg-seg]');
  var grid = $('.hg-grid3--archive');
  if (seg && grid) {
    var btns = $$('button[data-hg-view]', seg);
    var view = function (v) {
      grid.classList.toggle('hg-grid3--list', v === 'list');
      btns.forEach(function (b) { b.setAttribute('aria-pressed', String(b.getAttribute('data-hg-view') === v)); });
    };
    var saved = '';
    try { saved = window.sessionStorage.getItem('hg-view') || ''; } catch (e) { /* storage blocked */ }
    if (saved === 'list') view('list');
    btns.forEach(function (b) {
      b.addEventListener('click', function () {
        var v = b.getAttribute('data-hg-view');
        view(v);
        try { window.sessionStorage.setItem('hg-view', v); } catch (e) { /* storage blocked */ }
      });
    });
  }

  /* --------------------------------------------------------- copy link */
  $$('[data-hg-copy]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var url = location.href.split('#')[0];
      var done = function () { btn.setAttribute('aria-label', 'Link copied'); btn.title = 'Link copied'; };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () {});
    });
  });
})();
