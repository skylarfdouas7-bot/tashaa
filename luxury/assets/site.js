/* Tashaa · first page */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var WA = '94789397917';
  var wa = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var big = (window.devicePixelRatio || 1) * Math.max(innerHeight, 600) > 1200 ? 1100 : 620;
  var cut = function (n) { return 'assets/img/cut/' + n + '-' + big + '.webp'; };

  var TYPE = { Mini: 'Mini frock', Kaftan: 'Kaftan', Maxi: 'Maxi dress' };
  var DRESSES = [
    { n: 75, back: 74, name: 'Bathik Mini Frock', type: 'Mini', price: 'Rs 1,200', word: 'Bathik' },
    { n: 78, name: 'Sunset Kaftan', type: 'Kaftan', word: 'Sunset' },
    { n: 76, name: 'Amber Kaftan', type: 'Kaftan', k: 1.05 },
    { n: 77, name: 'Wine Kaftan', type: 'Kaftan' },
    { n: 79, name: 'Navy Kaftan', type: 'Kaftan', k: 1.05 },
    { n: 80, name: 'Plum Maxi', type: 'Maxi', word: 'Plum' },
    { n: 83, name: 'Pink Maxi', type: 'Maxi' },
    { n: 81, name: 'Sunset Maxi', type: 'Maxi', k: 1.02 },
    { n: 82, name: 'Orange & Navy Maxi', type: 'Maxi' }
  ];
  var orderMsg = function (d, size) {
    return 'Hi Tashaa, I want the ' + d.name + (size ? ' in size ' + size : '') + '.' +
      (d.price ? ' (' + d.price + ')' : ' What is the price?') + (size ? '' : ' My size is: ');
  };

  /* swipe helper */
  function swipe(el, fn) {
    var x0 = null, y0 = 0;
    el.addEventListener('pointerdown', function (e) { x0 = e.clientX; y0 = e.clientY; });
    el.addEventListener('pointerup', function (e) {
      if (x0 === null) return;
      var dx = e.clientX - x0, dy = e.clientY - y0; x0 = null;
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) fn(dx < 0 ? 1 : -1);
    });
    el.addEventListener('pointercancel', function () { x0 = null; });
  }

  /* watch: fires seen / unseen every time (animations replay) */
  function watch(el, seen, unseen, margin) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen(e.target); else if (unseen) unseen(e.target); });
    }, { rootMargin: margin || '0px 0px -8% 0px' }).observe(el);
  }

  /* ---------- 1. HERO ---------- */
  var hero = $('[data-hero]');
  var FEAT = [DRESSES[0], DRESSES[1], DRESSES[5]];
  var hi = 0, view = 'front', busy = false;
  var wordEl = $('[data-hero-word]'), models = $('[data-hero-models]'), views = $('[data-hero-views]');
  var orderBtn = $('[data-hero-order]');

  function fitWord() {
    var max = innerWidth >= 900 ? innerWidth * 0.8 : innerWidth * 0.94;
    var cap = innerWidth >= 900 ? Math.min(innerWidth * 0.2, innerHeight * 0.34) : innerWidth * 0.3;
    wordEl.style.setProperty('--wsize', cap + 'px');
    var w = 0; $$('.l', wordEl).forEach(function (l) { w += l.offsetWidth; });
    if (w > max) wordEl.style.setProperty('--wsize', (cap * max / w) + 'px');
  }
  function setWord(txt, animate) {
    var build = function () {
      wordEl.innerHTML = '';
      txt.split('').forEach(function (ch, i) {
        var s = document.createElement('span'); s.className = 'l' + (animate ? ' pre' : ''); s.style.setProperty('--i', i); s.textContent = ch; wordEl.appendChild(s);
      });
      fitWord();
      if (animate) { void wordEl.offsetWidth; $$('.l', wordEl).forEach(function (l) { l.classList.remove('pre'); }); }
    };
    var old = $$('.l', wordEl);
    if (animate && old.length && !reduce) { old.forEach(function (l) { l.classList.add('out'); }); setTimeout(build, 380); }
    else build();
  }
  function replayWord() {
    var ls = $$('.l', wordEl); ls.forEach(function (l) { l.classList.add('pre'); });
    void wordEl.offsetWidth; ls.forEach(function (l) { l.classList.remove('pre'); });
  }
  function showModel(src, alt, dir, k) {
    var old = $('.hero__model.is-on', models);
    var im = new Image(); im.className = 'hero__model'; im.alt = alt; im.decoding = 'async';
    im.style.setProperty('--dx', (dir * 60) + 'px'); im.style.height = ((k || 1) * 100) + '%'; im.src = src;
    var go = function () {
      models.appendChild(im); void im.offsetWidth; im.classList.add('is-on');
      if (old) { old.style.setProperty('--dx', (dir * 60) + 'px'); old.classList.remove('is-on'); old.classList.add('is-off'); setTimeout(function () { old.remove(); }, 900); }
    };
    (im.decode ? im.decode() : Promise.resolve()).then(go, go);
  }
  function heroInfo() {
    var d = FEAT[hi];
    $('[data-hero-n]').textContent = '0' + (hi + 1);
    var cap = $('[data-hero-cap]'); if (cap) cap.textContent = 'No. 0' + (hi + 1) + ' — ' + d.word;
    $('[data-hero-type]').textContent = TYPE[d.type];
    $('[data-hero-name]').textContent = d.name;
    $('[data-hero-price]').textContent = d.price || 'Ask for price';
    orderBtn.href = wa(orderMsg(d));
    views.classList.toggle('is-hidden', !d.back);
    $$('button', views).forEach(function (b) { b.classList.toggle('is-on', b.getAttribute('data-view') === view); });
    $$('[data-go]').forEach(function (b) { b.classList.toggle('is-on', +b.getAttribute('data-go') === hi); });
  }
  function heroTo(i, dir) {
    if (busy || i === hi) return; busy = true; setTimeout(function () { busy = false; }, 520);
    hi = i; view = 'front';
    var d = FEAT[hi];
    showModel(cut(d.n), 'Model wearing the ' + d.name.toLowerCase(), dir, d.k);
    setWord(d.word, true); heroInfo();
  }
  function heroGo(dir) { heroTo((hi + dir + FEAT.length) % FEAT.length, dir); }
  $('[data-hero-index]').addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (b) { var i = +b.getAttribute('data-go'); heroTo(i, i > hi ? 1 : -1); } });
  $('[data-hero-next]').addEventListener('click', function () { heroGo(1); });
  $('[data-hero-prev]').addEventListener('click', function () { heroGo(-1); });
  swipe($('[data-hero-stage]'), heroGo);
  views.addEventListener('click', function (e) {
    var b = e.target.closest('[data-view]'); if (!b) return;
    var v = b.getAttribute('data-view'), d = FEAT[hi]; if (v === view || !d.back) return;
    view = v; heroInfo();
    showModel(cut(v === 'back' ? d.back : d.n), 'Model wearing the ' + d.name.toLowerCase() + ', ' + v + ' view', v === 'back' ? 1 : -1);
  });
  var first = $('.hero__model', models); first.src = cut(75);
  setWord(FEAT[0].word, false); heroInfo();
  $$('.l', wordEl).forEach(function (l) { l.classList.add('pre'); });
  var ready = function () { wordEl.classList.add('intro'); hero.classList.add('is-ready'); replayWord(); clearTimeout(ready.t); ready.t = setTimeout(function () { wordEl.classList.remove('intro'); }, 2400); };
  (first.decode ? first.decode() : Promise.resolve()).then(ready, ready);
  watch(hero, function () { if (!hero.classList.contains('is-ready')) ready(); }, function () { hero.classList.remove('is-ready'); }, '0px');
  addEventListener('resize', function () { fitWord(); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitWord);

  /* ---------- reveals ---------- */
  $$('.why__list, .how__list').forEach(function (l) { $$('[data-rv]', l).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.12) + 's'); }); });
  $$('[data-rv]').forEach(function (el) { watch(el, function (t) { t.classList.add('in'); }, function (t) { t.classList.remove('in'); }); });

  /* ---------- 4. RUNWAY ---------- */
  var run = $('[data-run]'), stage = $('[data-run-stage]'), box = $('[data-run-models]'), thumbs = $('[data-run-thumbs]');
  var filter = 'All', list = DRESSES.slice(), ri = 0, shown = false;
  DRESSES.forEach(function (d, k) {
    var m = document.createElement('div'); m.className = 'rm'; m.setAttribute('aria-hidden', 'true'); if (d.k) m.style.height = (d.k * 100) + '%';
    m.innerHTML = '<img class="soft" src="assets/img/blur/' + d.n + '.webp" alt="" decoding="async" loading="lazy"><img class="sharp" src="' + cut(d.n) + '" alt="" decoding="async" loading="lazy">';
    m.addEventListener('click', function () { var j = list.indexOf(d); if (j > -1 && j !== ri) { ri = j; update(); } });
    box.appendChild(m); d.el = m;
  });
  function layout() {
    var W = stage.clientWidth, H = box.clientHeight, wide = innerWidth >= 900, n = list.length;
    DRESSES.forEach(function (d) {
      var j = list.indexOf(d), m = d.el, off = 0, x, s, o, z;
      if (j > -1 && shown) { off = j - ri; if (n > 2) { if (off > n / 2) off -= n; if (off < -n / 2) off += n; } }
      var a = Math.abs(off);
      if (j < 0 || !shown) { x = 0; s = 0.5; o = 0; z = 0; }
      else if (a === 0) { x = 0; s = 1; o = 1; z = 10; }
      else if (a === 1) { x = off * Math.min(W * (wide ? 0.2 : 0.31), 300); s = 0.66; o = 0.9; z = 6; }
      else if (a === 2) { x = Math.sign(off) * Math.min(W * (wide ? 0.34 : 0.62), 500); s = 0.5; o = wide ? 0.55 : 0; z = 3; }
      else { x = Math.sign(off) * W * 0.6; s = 0.4; o = 0; z = 1; }
      var y = -a * H * 0.045;
      m.style.transform = 'translate(calc(-50% + ' + x.toFixed(1) + 'px), ' + y.toFixed(1) + 'px) scale(' + s + ')';
      m.style.opacity = o; m.style.zIndex = z;
      m.style.pointerEvents = o > 0 && a > 0 ? 'auto' : 'none';
      m.classList.toggle('is-front', j > -1 && a === 0);
    });
  }
  function card() {
    var d = list[ri];
    $('[data-run-type]').textContent = TYPE[d.type];
    $('[data-run-name]').textContent = d.name;
    $('[data-run-price]').textContent = d.price || 'Ask for price';
    $$('[data-size]').forEach(function (a) { var sz = a.getAttribute('data-size'); a.href = wa(orderMsg(d, sz)); a.setAttribute('aria-label', 'Order the ' + d.name + ' in size ' + sz + ' on WhatsApp'); });
  }
  function drawThumbs() {
    thumbs.innerHTML = '';
    list.forEach(function (d, j) {
      var b = document.createElement('button'); b.type = 'button'; b.className = 'th'; b.setAttribute('role', 'listitem');
      b.setAttribute('aria-label', d.name + ', ' + (d.price || 'ask for price'));
      b.innerHTML = '<img src="assets/img/thumb/' + d.n + '.webp" alt="" width="76" height="101" loading="lazy" decoding="async"><span>' + (d.price || 'Ask') + '</span>';
      b.addEventListener('click', function () { ri = j; update(); });
      thumbs.appendChild(b);
    });
  }
  function update() {
    layout(); card();
    $$('.th', thumbs).forEach(function (b, j) { b.classList.toggle('is-on', j === ri); });
    var on = $$('.th', thumbs)[ri];
    if (on) thumbs.scrollTo({ left: on.offsetLeft - (thumbs.clientWidth - on.offsetWidth) / 2, behavior: reduce ? 'auto' : 'smooth' });
  }
  $$('[data-f]').forEach(function (c) {
    c.addEventListener('click', function () {
      filter = c.getAttribute('data-f');
      $$('[data-f]').forEach(function (x) { x.classList.toggle('is-on', x === c); x.setAttribute('aria-pressed', x === c); });
      list = filter === 'All' ? DRESSES.slice() : DRESSES.filter(function (d) { return d.type === filter; });
      ri = 0; drawThumbs(); update();
    });
  });
  swipe(stage, function (dir) { if (list.length > 1) { ri = (ri + dir + list.length) % list.length; update(); } });
  drawThumbs(); card(); update();
  watch(stage, function () { if (!shown) { shown = true; layout(); } }, function () { shown = false; layout(); }, '0px 0px -15% 0px');
  addEventListener('resize', layout);

  /* ---------- fabric close-up ---------- */
  var zoom = $('[data-zoom]'), pane = $('[data-zoom-pane]'), zimg = $('[data-zoom-img]'), lastFocus = null,
    fine = matchMedia('(hover: hover) and (pointer: fine)').matches;
  function openZoom(d, n) {
    lastFocus = document.activeElement;
    $('[data-zoom-name]').textContent = d.name;
    $('[data-zoom-hint]').textContent = fine ? 'Move your mouse to look closer' : 'Drag to look closer';
    zimg.alt = 'Close-up of the ' + d.name.toLowerCase();
    var centre = function () { pane.scrollLeft = (pane.scrollWidth - pane.clientWidth) / 2; pane.scrollTop = (pane.scrollHeight - pane.clientHeight) * 0.3; };
    zimg.onload = centre; zimg.src = 'assets/img/zoom/' + n + '.webp';
    zoom.hidden = false; document.documentElement.style.overflow = 'hidden';
    void zoom.offsetWidth; zoom.classList.add('is-open'); if (zimg.complete) centre();
    $('[data-zoom-close]').focus();
  }
  function closeZoom() {
    zoom.classList.remove('is-open'); document.documentElement.style.overflow = '';
    setTimeout(function () { zoom.hidden = true; zimg.removeAttribute('src'); }, 350);
    if (lastFocus) lastFocus.focus();
  }
  $('[data-zoom-close]').addEventListener('click', closeZoom);
  addEventListener('keydown', function (e) { if (e.key === 'Escape' && !zoom.hidden) closeZoom(); });
  if (fine) pane.addEventListener('mousemove', function (e) {
    var r = pane.getBoundingClientRect();
    pane.scrollLeft = (pane.scrollWidth - pane.clientWidth) * (e.clientX - r.left) / r.width;
    pane.scrollTop = (pane.scrollHeight - pane.clientHeight) * (e.clientY - r.top) / r.height;
  });
  $('[data-zoom-hero]').addEventListener('click', function () { var d = FEAT[hi]; openZoom(d, view === 'back' && d.back ? d.back : d.n); });
  $('[data-zoom-run]').addEventListener('click', function () { var d = list[ri]; openZoom(d, d.n); });

  /* warm the hero's other dresses once the page is idle */
  setTimeout(function () { [78, 80, 74].forEach(function (n) { var i = new Image(); i.src = cut(n); }); }, 1500);
})();
