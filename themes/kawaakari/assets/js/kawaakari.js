(function () {
var d = document,r = d.documentElement,mq = matchMedia('(prefers-color-scheme: dark)'),O = ['light','system','dark'],P,G = 'getAttribute',S = 'setAttribute';
var on = (t,e,f,o)=>t.addEventListener(e,f,o),$ = s=>d.querySelector(s),$$ = (s,f)=>d.querySelectorAll(s).forEach(f),mk = (t,c,x,o)=>Object.assign(d.createElement(t),{className: c,textContent: x},o),cp = (b,p)=>{var o = b.textContent,s = m=>{b.textContent = m; setTimeout(()=>b.textContent = o,1500);}; p.then(()=>s('Copied'),()=>s('Failed'));};
$$('[data-kw-js][hidden]',e=>e.hidden = false);
function st() {try {return localStorage.getItem('hm-theme');} catch (e) {return null;}}
function cur() {return st()||'system';}
function paint(v) {
var k = r[G]('data-kw-mode'),n = O[(O.indexOf(v) + 1) % 3];
if (v==='dark'||(v==='system'&&(st()==='system'?mq.matches:k==='dark'||(k==='auto'&&mq.matches)))) r[S]('data-theme','dark'); else r.removeAttribute('data-theme');
$$('[data-kw-mode-set]',b=>b[S]('aria-pressed',b[G]('data-kw-mode-set')===v));
$$('[data-kw-mode-cycle]',b=>{b[S]('aria-label','Switch to ' + n); b[S]('data-kw-now',v);});
}
paint(cur());
on(mq,'change',()=>cur()==='system'&&paint('system'));
on(d,'click',e=>{
var s = e.target.closest('[data-kw-mode-set],[data-kw-mode-cycle]'),v;
if (!s) return;
v = s[G]('data-kw-mode-set')||O[(O.indexOf(cur()) + 1) % 3];
try {localStorage.setItem('hm-theme',v);} catch (x) {}
paint(v);
});
function apply(j) {
var n = j.feedback.retention_days;
r[S]('data-doc-tools','1');
if (n > 0&&n % 1===0) $$('[data-kw-retention]',e=>e.textContent = n);
if (j.feedback.comment===false) $$('.kw-fb details',e=>e.hidden = true);
}
function dt() {
return P||(P = new Promise(ok=>{
var c;
try {c = sessionStorage.getItem('kw-dt');} catch (e) {}
if (c==='0') {r[S]('data-doc-tools','0'); return ok(false);}
if (c) try {apply(JSON.parse(c)); return ok(true);} catch (e) {}
fetch('/p/doc-tools/ping',{credentials: 'same-origin'}).then(x=>{if (x.status!==200) throw 0; return x.json();}).then(j=>{
if (Object(j.feedback)!==j.feedback) throw 0;
try {sessionStorage.setItem('kw-dt',JSON.stringify(j));} catch (e) {} apply(j); ok(true);
}).catch(()=>{try {sessionStorage.setItem('kw-dt',0);} catch (e) {} r[S]('data-doc-tools','0'); ok(false);});
}));
}
function go() {E.forEach(e=>removeEventListener(e,go)); dt();}
var E = ['pointerdown','pointermove','wheel','touchstart','keydown','focusin'];
try {if (sessionStorage.getItem('kw-dt')) dt();} catch (e) {}
E.forEach(e=>on(window,e,go,{once: true,passive: true}));
var names = {};
$$('.kw-prose pre>code',c=>{
var p = c.parentNode,f = p.parentNode,l = (c.className.match(/language-(\w+)/)||[])[1],b = f.classList.contains('hm-code')&&f.querySelector('.hm-code__title'),k;
if (!b) p.before(b = mk('div',''));
b.classList.add('kw-codebar');
var t = b.textContent.trim()||'Code sample' + (l?', ' + l:''),n = names[t] = (names[t]||0) + 1,ov = ()=>{
if (p.scrollWidth>p.clientWidth) {p.tabIndex = 0; p[S]('role','region'); p[S]('aria-label',n>1?t + ' ' + n:t);} else ['tabindex','role','aria-label'].forEach(a=>p.removeAttribute(a));
};
window.ResizeObserver?new ResizeObserver(ov).observe(p):(ov(),on(window,'resize',ov));
if (l) b.append(mk('span','kw-codebar__lang',l));
if (navigator.clipboard) b.append(k = mk('button','kw-codebar__copy','Copy',{type: 'button',onclick: ()=>cp(k,navigator.clipboard.writeText(c.innerText))}));
});
$$('.kw-prose h2[id],.kw-prose h3[id]',h=>{var a = mk('a','kw-anchor','#',{href: '#' + h.id}); a[S]('aria-label','Link to this section'); h.append(a);});
function spy() {
var id;
$$('.kw-prose h2[id],.kw-prose h3[id]',h=>{if (!h.closest('[hidden]')&&h.getBoundingClientRect().top <= 110) id = h.id;});
$$('.kw-doc__toc a,.kw-mbar a',a=>a.hash==='#' + id?a[S]('aria-current','true'):a.removeAttribute('aria-current'));
}
if ($('.kw-doc__toc')) {on(window,'scroll',spy,{passive: true}); spy();}
var D = $('#kw-search'),Q = $('#kw-search-q'),L = $('#kw-search-list'),T = $('.kw-dlg__tabs'),R = [],F = '',I = -1,U = '',W,X,H;
function mark(el,s) {
var t = s.split(/\s+/).filter(w=>w.length > 1).map(w=>w.replace(/\W/g,'\\$&'));
if (!t.length) return;
var re = new RegExp('(' + t.join('|') + ')','gi'),w = d.createTreeWalker(el,4),n = [],x;
while (x = w.nextNode()) n.push(x);
n.forEach(x=>{var p = x.data.split(re),f = d.createDocumentFragment(); if (p.length < 2) return; p.forEach((s,i)=>f.append(i % 2?mk('mark','',s):s)); x.replaceWith(f);});
}
if (D) {
var opts = ()=>L.querySelectorAll('[role=option]');
function pick(i) {var o = opts(); if (!o.length) return; I = (i + o.length) % o.length; o.forEach((e,k)=>e[S]('aria-selected',k===I)); Q[S]('aria-activedescendant',o[I].id);o[I].scrollIntoView({block:'nearest'});}
function show() {
var g = new Set(R.map(x=>x.group)),tabs = R.length&&!g.has(undefined)&&g.size > 1,m = new Map,i = 0;
if (!g.has(F)) F = '';
T.hidden = !tabs;
T.querySelectorAll('button').forEach(b=>{var v = b[G]('data-g'); b.hidden = v&&!g.has(v); b[S]('aria-pressed',v===F);});
L.textContent = ''; I = -1; Q.removeAttribute('aria-activedescendant');
R.filter(x=>!tabs||!F||x.group===F).forEach(x=>{var k = x.section||''; m.has(k)||m.set(k,[]); m.get(k).push(x);});
m.forEach((a,k)=>{k&&L.append(mk('div','kw-dlg__sg',k,{role: 'presentation'})); a.forEach(x=>{var e = mk('a','kw-dlg__r','',{href: x.path,id: 'kw-search-o' + i++,role: 'option'}); e.append(mk('b','',x.title)); if (x.excerpt) e.append(mk('span','',x.excerpt)); mark(e,Q.value); L.append(e);});});
if (!i&&Q.value) L.append(mk('p','kw-dlg__none','No results'));
Q[S]('aria-expanded',i > 0);
if (i) pick(0);
$('.kw-dlg__all').href = U||'/search?type=doc&q=' + encodeURIComponent(Q.value);
}
function find() {
clearTimeout(W); X&&X.abort(); I = -1; Q.removeAttribute('aria-activedescendant'); opts().forEach(e=>e[S]('aria-selected',false));
W = setTimeout(()=>{
var v = Q.value.trim();
if (!v) {R = []; U = ''; return show();}
X = new AbortController();
fetch('/p/doc-tools/search?q=' + encodeURIComponent(v),{signal: X.signal}).then(x=>x.ok?x.json():{}).then(j=>{R = Array.isArray(j.results)?j.results:[]; U = j.all_url||''; show();},e=>{if (e.name!=='AbortError') {R = []; show();}});
},120);
}
var open = (v,o)=>{H = o; R = []; Q.value = v; D.showModal(); show(); find();};
on(Q,'input',find);
on(T,'click',e=>{var b = e.target.closest('button'); if (b) {F = b[G]('data-g'); show(); Q.focus();}});
on(D,'keydown',e=>{var k = e.key; if (k==='ArrowDown'||k==='ArrowUp') {e.preventDefault(); pick(k==='ArrowDown'?I + 1:I < 1?-1:I - 1);} else if (k==='Enter'&&e.target===Q&&I >= 0) {e.preventDefault(); location.href = opts()[I].href;} else if (k==='Escape'&&!Q.value) {e.preventDefault(); D.close();}});
on(D,'click',e=>e.target===D&&D.close());
on(D,'close',()=>H&&H.focus());
$$('[data-kw-search] input[type=search]',i=>{var f = e=>dt().then(ok=>{if (ok&&D.showModal&&!D.open) {open(e.type==='input'?i.value:'',i); i.value = '';}}); on(i,'click',f); on(i,'input',f);});
on(window,'keydown',e=>{
var t = e.target,c = e.key==='k'&&(e.ctrlKey||e.metaKey),s = e.key==='/'&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&!/^(INPUT|TEXTAREA|SELECT)$/.test(t.tagName)&&!t.isContentEditable;
if (!$('[data-kw-search] kbd')||!(c||s)) return;
e.preventDefault();
dt().then(ok=>{if (ok&&D.showModal) D.open||open('',t); else ([...d.querySelectorAll('[data-kw-search] input')].find(i=>i.offsetParent)||r).focus();});
});
}
$$('.kw-hit__snip',e=>mark(e,new URLSearchParams(location.search).get('q')||''));
$$('.kw-fb [value=no]',b=>on(b,'click',e=>{var m = b.nextElementSibling; if (m&&!m.hidden&&!m.open) {e.preventDefault(); m.open = true; $('.kw-fb textarea').focus();}}));
$$('[data-kw-copy-md]',b=>on(b,'click',()=>cp(b,dt().then(ok=>{if (!ok) throw 0; return fetch('/p/doc-tools/md?path=' + encodeURIComponent(location.pathname));}).then(x=>{if (!x.ok) throw 0; return x.text();}).then(t=>navigator.clipboard.writeText(t)))));
$$('[data-kw-ai]',a=>{var u = ()=>a.href = {c: '//chatgpt.com/?q=',a: '//claude.ai/new?q='}[a[G]('data-kw-ai')] + encodeURIComponent('Read ' + (r[G]('data-doc-tools')==='1'?location.origin + '/p/doc-tools/md?path=' + location.pathname:location.href) + ' and help me with it.'); u(); a.target = '_blank'; a.rel = 'noopener'; on(a,'click',u);});
$$('.kw-ibtn--search',a=>on(a,'click',e=>{e.preventDefault();dt().then(ok=>ok&&D.showModal?open('',a):location.href=a.href);}));
on(d,'click',e=>$$('.kw-split__more[open]',m=>m.contains(e.target)||(m.open = false)));
on(d,'keydown',e=>e.key==='Escape'&&$$('.kw-split__more[open]',m=>{m.open = false; m.firstChild.focus();}));
$$('.hm-tabs',(w,x)=>{var P = [...w.children].filter(p=>p.classList.contains('hm-tabs__panel')),n = P.length,b = mk('div','hm-tabs__bar',''),q = 'kw-tab'+x+'-',T,sel = (i,f)=>T.forEach((t,j)=>{var y = j===i; t[S]('aria-selected',y); t.tabIndex = y?0:-1; P[j].hidden = !y; y&&f&&t.focus();}); if (!n) return; b[S]('role','tablist');
T = P.map((p,i)=>{var l = p.querySelector(':scope > .hm-tabs__label'),t = mk('button','hm-tabs__tab',(l&&l.textContent.trim())||'Tab '+(i+1),{type: 'button',id: q+i+'t'}); t[S]('role','tab'); t[S]('aria-controls',p.id = q+i); p[S]('role','tabpanel'); p[S]('aria-labelledby',t.id); on(t,'click',()=>sel(i)); on(t,'keydown',e=>{if (e.altKey||e.ctrlKey||e.metaKey) return; var k = {ArrowRight: i+1,ArrowLeft: i+n-1,Home: 0,End: n-1}[e.key]; k!=null&&(e.preventDefault(),sel(k%n,1));}); b.append(t); return t;});
w.prepend(b); sel(0); w.classList.add('kw-tabs-on');
var h = ()=>{var e,i = -1; try {e = d.getElementById(decodeURIComponent(location.hash.slice(1))); i = P.findIndex(p=>p.contains(e));} catch (_) {} if (i>=0) {sel(i); T[i].scrollIntoView({inline: 'center'}); e.scrollIntoView();}};
h(); on(window,'hashchange',h);});
})();
