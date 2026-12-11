/* Kazahana: turns the core footnotes of a post into margin notes.
   Without this file the numbered list at the end of the post still works.
   A reference whose note is not in the same text (a teaser) is left as it is. */
(function () {
  var proses = document.querySelectorAll('.kz-prose');
  for (var p = 0; p < proses.length; p++) enhance(proses[p]);

  function enhance(prose) {
    var refs = prose.querySelectorAll('sup.hm-fn-ref > a[href^="#fn-"]');
    var done = 0;
    for (var i = 0; i < refs.length; i++) {
      var a = refs[i];
      var id = a.getAttribute('href').slice(1);
      if (!/^fn-[\w-]+$/.test(id)) continue;
      var li = document.getElementById(id);
      if (!li || !prose.contains(li)) continue;
      var n = a.textContent.trim();
      var key = 'hm-kz-mn-' + id.slice(3);

      var box = document.createElement('input');
      box.type = 'checkbox';
      box.id = key;
      box.className = 'kz-mn-t';

      var lab = document.createElement('label');
      lab.htmlFor = key;
      lab.id = a.id; /* keeps #fnref-N, the target of the back link */
      var sr = document.createElement('span');
      sr.className = 'kz-sr';
      sr.textContent = 'Note ';
      lab.appendChild(sr);
      lab.appendChild(document.createTextNode(n));

      var note = document.createElement('span');
      note.className = 'kz-mn';
      var num = document.createElement('b');
      num.textContent = n;
      note.appendChild(num);
      copyInline(li, note);

      var sup = a.parentNode;
      sup.replaceChild(lab, a);
      sup.parentNode.insertBefore(box, sup);
      sup.parentNode.insertBefore(note, sup.nextSibling);
      done++;
    }
    if (done && done === prose.querySelectorAll('.hm-footnotes > li').length) {
      prose.classList.add('kz-mn-on');
    }
  }

  /* the note's inline content, without the back link; a block child gives its own children */
  function copyInline(from, to) {
    for (var c = from.firstChild; c; c = c.nextSibling) {
      if (c.nodeType === 1 && c.classList.contains('hm-fn-back')) continue;
      if (c.nodeType === 1 && /^(P|DIV)$/.test(c.nodeName)) {
        copyInline(c, to);
        to.appendChild(document.createTextNode(' '));
      } else {
        to.appendChild(c.cloneNode(true));
      }
    }
  }
})();
