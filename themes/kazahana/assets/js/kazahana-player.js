(function () {
  if (window.kzPlayer) return;
  window.kzPlayer = 1;
  var RATES = [1, 1.25, 1.5, 2];

  function clock(s) {
    s = Math.max(0, Math.floor(s || 0));
    var h = Math.floor(s / 3600), m = Math.floor(s / 60) % 60, x = s % 60;
    return (h ? h + ':' + String(m).padStart(2, '0') : m) + ':' + String(x).padStart(2, '0');
  }

  function player(root) {
    var a = root.querySelector('audio'), bar = root.querySelector('.kz-pl');
    if (!a || !bar || root.dataset.kzOn) return;
    root.dataset.kzOn = '1';
    var play = bar.querySelector('[data-kz-play]'), rate = bar.querySelector('[data-kz-rate]'),
        rv = bar.querySelector('[data-kz-rate-v]'), seek = bar.querySelector('[data-kz-seek]'),
        cur = bar.querySelector('[data-kz-cur]'), len = bar.querySelector('[data-kz-len]');
    if (!play || !rate || !rv || !seek || !cur || !len) return;
    a.removeAttribute('controls');
    bar.hidden = false;
    var dragging = false;

    function native() {
      a.controls = true;
      bar.hidden = true;
    }

    function sync() {
      var p = !a.paused, name = play.querySelector('.kz-sr');
      if (name) name.textContent = p ? 'Pause' : 'Play';
      play.classList.toggle('is-playing', p);
      cur.textContent = clock(a.currentTime);
      if (!dragging) seek.value = Math.floor(a.currentTime);
      seek.setAttribute('aria-valuetext', clock(a.currentTime) + ' of ' + len.textContent);
    }

    a.addEventListener('loadedmetadata', function () {
      if (isFinite(a.duration) && a.duration > 0) {
        seek.max = Math.floor(a.duration);
        seek.disabled = false;
        len.textContent = clock(a.duration);
        sync();
      }
    });
    ['play', 'pause', 'timeupdate', 'ended', 'seeked'].forEach(function (e) { a.addEventListener(e, sync); });
    play.addEventListener('click', function () {
      if (a.paused) {
        var r = a.play();
        if (r && r.catch) r.catch(native);
      } else {
        a.pause();
      }
    });
    bar.querySelectorAll('[data-kz-skip]').forEach(function (b) {
      b.addEventListener('click', function () {
        var d = Number(b.getAttribute('data-kz-skip')) || 0,
            end = isFinite(a.duration) ? a.duration : Infinity;
        a.currentTime = Math.min(end, Math.max(0, a.currentTime + d));
        sync();
      });
    });
    rate.addEventListener('click', function () {
      var i = (RATES.indexOf(a.playbackRate) + 1) % RATES.length;
      a.playbackRate = RATES[i];
      rv.textContent = RATES[i] + '\u00d7';
    });
    a.addEventListener('error', native);
    ['pointerdown', 'keydown'].forEach(function (e) { seek.addEventListener(e, function () { dragging = true; }); });
    ['pointerup', 'keyup', 'blur', 'change'].forEach(function (e) { seek.addEventListener(e, function () { dragging = false; }); });
    seek.addEventListener('input', function () { a.currentTime = Number(seek.value) || 0; });
    sync();
  }

  function transcript() {
    if (location.hash !== '#transcript') return;
    var d = document.getElementById('transcript');
    if (d && d.tagName === 'DETAILS') d.open = true;
  }

  function copy(btn) {
    btn.hidden = false;
    var ok = btn.parentNode.querySelector('.kz-listen__ok');
    btn.addEventListener('click', function () {
      var u = new URL(btn.getAttribute('data-kz-copy'), location.href).href;
      var done = function () { if (ok) ok.textContent = 'Copied: ' + u; };
      var fail = function () { if (ok) ok.textContent = 'Copy this address: ' + u; };
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(u).then(done, fail);
      else fail();
    });
  }

  function absolute(a) {
    try {
      var u = new URL(a.getAttribute('href'), location.href).href;
      a.setAttribute('href', u);
      a.textContent = u;
    } catch (e) { /* unparseable address: leave the link as is */ }
  }

  function init() {
    document.querySelectorAll('[data-kz-abs]').forEach(absolute);
    document.querySelectorAll('[data-kz-player]').forEach(player);
    document.querySelectorAll('[data-kz-copy]').forEach(copy);
    transcript();
  }

  window.addEventListener('hashchange', transcript);
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
