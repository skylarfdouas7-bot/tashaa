/* Tashaa · first page */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var WA = '94789397917';
  var wa = function (msg) { return 'https://wa.me/' + WA + '?text=' + encodeURIComponent(msg); };
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var big = (window.devicePixelRatio || 1) * Math.max(innerHeight, 600) > 1200 ? 1100 : 620;
  var cut = function (n) { return 'assets/img/cut/' + n + '-' + big + '.webp?v=4'; };

  var TYPE = { Mini: 'Mini frock', Kaftan: 'Kaftan', Maxi: 'Maxi dress' };
  var DRESSES = [
    { n: 75, back: 74, name: 'Bathik Mini Frock', type: 'Mini', price: 'Rs 1,200', word: 'Bathik' },
    { n: 78, name: 'Sunset Kaftan', type: 'Kaftan', word: 'Sunset' },
    { n: 76, name: 'Amber Kaftan', type: 'Kaftan' },
    { n: 77, name: 'Wine Kaftan', type: 'Kaftan' },
    { n: 79, name: 'Navy Kaftan', type: 'Kaftan' },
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
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) { if (window.tashaaSfx) window.tashaaSfx('pan'); fn(dx < 0 ? 1 : -1); }
    });
    el.addEventListener('pointercancel', function () { x0 = null; });
  }

  /* watch: fires seen / unseen every time (animations replay) */
  function watch(el, seen, unseen, margin) {
    new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) seen(e.target); else if (unseen) unseen(e.target); });
    }, { rootMargin: margin || '0px 0px -8% 0px' }).observe(el);
  }

  /* ---------- 1. HERO (Percival-style film strip) ----------
     Every piece sits on one long row. A "stop" pans the row left; each piece moves by
     stop * depth (z), so close shots slide faster than far ones: that is the depth.
     x = where the piece's centre sits on screen at its own stop (share of width),
     top / h = share of the hero height. No dress is cut at the sides, and none is shown
     much bigger than its photo, so they stay sharp. */
  var hero = $('[data-ph]'), track = $('[data-ph-track]'), wordEl = $('[data-hero-word]'), wordWrap = $('[data-ph-wordwrap]'), rail = $('[data-ph-rail]');
  var STOPS = [
    { d: DRESSES[0], word: 'Bathik' },
    { d: DRESSES[5], word: 'Plum' },
    { d: DRESSES[3], word: 'Wine' }
  ];
  var ASPECT = { 74: .340, 75: .416, 76: .346, 77: .348, 78: .426, 79: .399, 80: .318, 81: .319, 82: .439, 83: .302 };
  var WIDE = {
    P: [0, 0.36, 1.05],
    A: { n: 75, s: 0, x: 0.21, top: 0.15, h: 1.45, z: 1.15, tag: [0.9, 0.04] },
    B: { n: 78, s: 0, x: 0.50, top: 0.27, h: 0.6, z: 1.0, tag: [0.92, 0.16] },
    C: { n: 80, s: 0, x: 0.80, top: 0.03, h: 1.75, z: 1.4, tag: [0.04, 0.36] },
    T1: { s: 1, x: 0.66, z: 1.15 },
    D: { n: 76, s: 1, x: 0.90, top: 0.24, h: 0.64, z: 1.05, tag: 'top' },
    E: { n: 77, s: 2, x: 0.42, top: 0.15, h: 1.45, z: 1.15, tag: 'top' },
    T2: { s: 2, x: 0.71, z: 1.15 },
    F: { n: 79, s: 2, x: 0.92, top: 0.25, h: 0.58, z: 1.0, tag: 'top' }
  };
  var TALL = {
    P: [0, 1.05, 2.1],
    A: { n: 75, s: 0, x: 0.36, top: 0.27, h: 0.64, z: 1.15, tag: [0.5, -0.02] },
    B: { n: 78, s: 0, x: 0.80, top: 0.44, h: 0.38, z: 1.0, tag: [0.5, -0.02] },
    C: { n: 80, s: 1, x: 0.27, top: 0.2, h: 0.75, z: 1.4, tag: [0.5, -0.02] },
    T1: { s: 1, x: 0.76, z: 1.15 },
    D: { n: 76, s: 2, x: 0.22, top: 0.38, h: 0.44, z: 1.0, tag: [0.5, -0.02] },
    E: null,
    T2: { s: 2, x: 0.7, z: 1.15 },
    F: null
  };
  var L, W = 0, H = 0, at = 0, busy = false, dpr = Math.min(window.devicePixelRatio || 1, 2);
  var parts = $$('[data-k]', track);
  var size = function (px) { var q = px * dpr; return q > 2400 ? 3200 : q > 1600 ? 2400 : q > 1100 ? 1600 : q > 620 ? 1100 : 620; };
  /* load a photo in the background, then swap it in (never shows a half-drawn photo; a sharper one replaces a softer one) */
  function setImg(im, n, w) {
    if (w <= +(im.getAttribute('data-w') || 0)) return im.ready || Promise.resolve();
    im.setAttribute('data-w', w);
    var src = 'assets/img/cut/' + n + '-' + w + '.webp?v=4', pre = new Image();
    var p = new Promise(function (res) {
      pre.onload = function () {
        var show = function () { if (w > +(im.getAttribute('data-shown') || 0)) { im.src = src; im.setAttribute('data-shown', w); im.classList.add('is-loaded'); var t = im.parentNode.tag; if (t && L) t.classList.toggle('is-in', tagOn(im.parentNode)); } res(); };
        pre.decode ? pre.decode().then(show, show) : show();
      };
      pre.onerror = function () { res(); };
    });
    pre.src = src;
    if (!im.ready) im.ready = p;
    return p;
  }
  var byN = function (n) { return DRESSES.filter(function (x) { return x.n === n; })[0]; };

  /* little name tags that ride on each dress and open WhatsApp for it */
  $$('[data-tag]', track).forEach(function (a) {
    var d = byN(+a.getAttribute('data-tag')), i = DRESSES.indexOf(d) + 1;
    a.innerHTML = '<span class="ph__tagn">No. 0' + i + '</span><span class="ph__tagname">' + d.name + '</span><span class="ph__tagsub">' + TYPE[d.type] + ' · S M L' + (d.price ? ' · ' + d.price : '') + '</span>';
    a.href = wa(orderMsg(d)); a.setAttribute('aria-label', 'Order the ' + d.name + ' on WhatsApp');
    var fig = a.parentNode; fig.tag = a; track.appendChild(a);   // tags sit above every dress
  });

  /* a tag shows only while its dress is on screen at this stop and its photo is in */
  function tagOn(el) {
    var c = L[el.getAttribute('data-k')]; if (!c || !c.h) return false;
    var lx = c.x + L.P[c.s] * c.z - L.P[at] * c.z;
    return c.s === at && lx > 0.04 && lx < 0.96 && el.firstElementChild.hasAttribute('data-shown');
  }
  function place(instant) {
    W = hero.clientWidth; H = hero.clientHeight;
    /* on phones and tall screens no model may run under the bottom bar: her feet stay in view */
    var hr = hero.getBoundingClientRect(), barEl = $('[data-ph-box]'), floor = Infinity;
    if (W / H < 1.1 && barEl) floor = Math.min(barEl.getBoundingClientRect().top, $('[data-hero-next]').getBoundingClientRect().top) - hr.top - 14;
    L = W / H < 1.1 ? TALL : WIDE;
    hero.classList.toggle('is-tall', L === TALL);
    if (instant) hero.classList.add('is-still');
    parts.forEach(function (el) {
      var c = L[el.getAttribute('data-k')];
      el.hidden = !c; if (el.tag) el.tag.hidden = !c; if (!c) return;
      var home = c.x + L.P[c.s] * c.z;                       // spot on the row
      var x = (home - L.P[at] * c.z) * W;                    // where it shows now
      if (c.h) {
        var ph = Math.min(c.h * H, floor - c.top * H), pw = ph * ASPECT[c.n], im = el.firstElementChild, tag = el.tag, tall = L === TALL;
        el.style.height = ph + 'px'; el.style.width = pw + 'px'; el.style.top = (c.top * H) + 'px';
        if (c.s === at && im.hasAttribute('data-shown')) setImg(im, c.n, size(ph));
        var up = tall || c.tag === 'top', tx = up ? x : x - pw / 2 + c.tag[0] * pw, ty = up ? c.top * H - 10 : c.top * H + c.tag[1] * ph;
        tag.classList.toggle('is-top', up && !tall);
        tag.hidden = false;
        tag.style.transform = 'translate3d(' + tx.toFixed(1) + 'px,' + ty.toFixed(1) + 'px,0)';
        tag.classList.toggle('to-left', !up && c.tag[0] < 0.5);
        var lx = x / W;                                      // tag only while its dress is in view
        tag.classList.toggle('is-in', tagOn(el));
      }
      el.style.transform = 'translate3d(' + x.toFixed(1) + 'px,0,0) translateX(-50%)';
      if (el.hasAttribute('data-stop')) el.classList.toggle('is-on', +el.getAttribute('data-stop') === at);
    });
    wordWrap.style.transform = 'translate3d(' + (-L.P[at] * 0.22 * W).toFixed(1) + 'px,0,0)';
    if (instant) { void track.offsetWidth; hero.classList.remove('is-still'); }
  }

  /* big faint word: letters drop out and rise in */
  function setWord(txt, animate) {
    var build = function () {
      wordEl.innerHTML = '';
      txt.split('').forEach(function (ch, i) {
        var s = document.createElement('span'); s.className = 'l' + (animate ? ' pre' : ''); s.style.setProperty('--i', i); s.textContent = ch; wordEl.appendChild(s);
      });
      if (animate) { void wordEl.offsetWidth; $$('.l', wordEl).forEach(function (l) { l.classList.remove('pre'); }); }
    };
    var old = $$('.l', wordEl);
    if (animate && old.length && !reduce) { old.forEach(function (l) { l.classList.add('out'); }); setTimeout(build, 360); }
    else build();
  }
  function info() {
    var d = STOPS[at].d, i = DRESSES.indexOf(d) + 1;
    $('[data-ph-n]').textContent = '0' + (at + 1);
    $('[data-ph-name]').textContent = d.name;
    $('[data-ph-price]').textContent = d.price || 'Ask for price';
    $('[data-ph-bar]').style.transform = 'scaleX(' + ((at + 1) / STOPS.length) + ')';
    var box = $('[data-ph-box]'); box.href = wa(orderMsg(d)); box.setAttribute('aria-label', 'Order the ' + d.name + ' on WhatsApp');
    rail.classList.remove('is-in'); clearTimeout(info.t);
    info.t = setTimeout(function () {
      rail.textContent = 'No. 0' + i + '  —  ' + d.name + '  —  ' + TYPE[d.type] + '  —  Sizes S · M · L  —  Cash on delivery  —  Islandwide';
      if (rail.scrollHeight > rail.clientHeight + 2) rail.textContent = 'No. 0' + i + '  —  ' + d.name + '  —  Sizes S · M · L  —  Cash on delivery';
      if (rail.scrollHeight > rail.clientHeight + 2) rail.textContent = 'No. 0' + i + '  —  ' + d.name;
      rail.classList.add('is-in');
    }, 350);
  }
  function go(i) {
    if (busy || i === at) return; busy = true; setTimeout(function () { busy = false; }, 700);
    at = i; place(false); setWord(STOPS[at].word, true); info(); tick();
  }
  function stopReady(s) {
    return parts.every(function (el) { var c = L[el.getAttribute('data-k')]; return !c || !c.h || c.s !== s || el.firstElementChild.hasAttribute('data-shown'); });
  }
  function step(dir) { go((at + dir + STOPS.length) % STOPS.length); }

  /* moves by itself every 5 s; waits while you point at it, touch it, or it is off screen */
  var AUTO = 5000, timer = 0, seen = false, held = false;
  function tick() {
    clearTimeout(timer);
    hero.style.setProperty('--auto', AUTO + 'ms');
    hero.classList.remove('is-timing'); void hero.offsetWidth;
    if (reduce || !seen || held || document.hidden) return;
    hero.classList.add('is-timing');
    timer = setTimeout(function wait() {
      var nx = (at + 1) % STOPS.length;
      if (stopReady(nx)) step(1); else timer = setTimeout(wait, 250);
    }, AUTO);
  }
  document.addEventListener('visibilitychange', tick);

  $('[data-hero-next]').addEventListener('click', function () { step(1); });
  $('[data-hero-prev]').addEventListener('click', function () { step(-1); });
  swipe(hero, step);
  hero.addEventListener('keydown', function (e) { if (e.key === 'ArrowRight') step(1); if (e.key === 'ArrowLeft') step(-1); });
  $$('[data-ph-order]').forEach(function (a) { a.href = wa(orderMsg(byN(+a.getAttribute('data-ph-order')))); });

  setWord(STOPS[0].word, false); info(); place(true);
  $$('.l', wordEl).forEach(function (l) { l.classList.add('pre'); });
  var ready = function () { hero.classList.add('is-ready'); $$('.l', wordEl).forEach(function (l) { l.classList.remove('pre'); }); };
  var fail = setTimeout(ready, 2500);
  /* first: a small copy of the first view (about 40 KB each), then its sharp copy, then the other stops in order */
  var inView = function (s) { return parts.filter(function (el) { var c = L[el.getAttribute('data-k')]; return c && c.h && c.s === s; }); };
  var load = function (els, sharp) { return Promise.all(els.map(function (el) { var c = L[el.getAttribute('data-k')]; return setImg(el.firstElementChild, c.n, sharp ? size(c.h * H) : 620); })); };
  load(inView(0), false).then(function () { clearTimeout(fail); ready(); return load(inView(0), true); })
    .then(function () { return load(inView(1), false); }).then(function () { return load(inView(2), false); })
    .then(function () { return load(inView(1), true); }).then(function () { return load(inView(2), true); });
  watch(hero, function () { seen = true; if (!hero.classList.contains('is-ready')) ready(); tick(); }, function () { seen = false; tick(); hero.classList.remove('is-ready'); $$('.l', wordEl).forEach(function (l) { l.classList.add('pre'); }); }, '0px');
  var rt; addEventListener('resize', function () { clearTimeout(rt); rt = setTimeout(function () { place(true); }, 120); });
  /* the bottom bar grows when a long name wraps or the font arrives: re-fit the models above it */
  if (window.ResizeObserver) { var bh = 0; new ResizeObserver(function (es) { var nh = Math.round(es[0].contentRect.height); if (nh !== bh) { var first = !bh; bh = nh; place(first); } }).observe($('[data-ph-box]')); }

  /* ---------- reveals ---------- */
  $$('.why__list, .how__list').forEach(function (l) { $$('[data-rv]', l).forEach(function (el, i) { el.style.setProperty('--d', (i * 0.12) + 's'); }); });
  $$('[data-rv]').forEach(function (el) { watch(el, function (t) { t.classList.add('in'); }, function (t) { t.classList.remove('in'); }); });

  /* ---------- 4. RUNWAY ---------- */
  var run = $('[data-run]'), stage = $('[data-run-stage]'), box = $('[data-run-models]'), thumbs = $('[data-run-thumbs]');
  var filter = 'All', list = DRESSES.slice(), ri = 0, shown = false;
  DRESSES.forEach(function (d, k) {
    var m = document.createElement('div'); m.className = 'rm'; m.setAttribute('aria-hidden', 'true'); if (d.k) m.style.height = (d.k * 100) + '%';
    m.innerHTML = '<img class="soft" src="assets/img/blur/' + d.n + '.webp?v=4" alt="" decoding="async" loading="lazy"><img class="sharp" src="' + cut(d.n) + '" alt="" decoding="async" loading="lazy">';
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
    layout(); card(); if (typeof runTick === 'function') runTick();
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
  var runT = 0, RUN_AUTO = 3500;
  function runTick() {
    clearTimeout(runT);
    if (reduce || !shown || document.hidden || list.length < 2) return;
    runT = setTimeout(function () { ri = (ri + 1) % list.length; update(); }, RUN_AUTO);
  }
  watch(stage, function () { if (!shown) { shown = true; layout(); } runTick(); }, function () { shown = false; layout(); runTick(); }, '0px 0px -15% 0px');
  document.addEventListener('visibilitychange', runTick);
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
    zimg.onload = centre; zimg.src = 'assets/img/zoom/' + n + '.webp?v=4';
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
  $$('[data-ph-zoom]').forEach(function (b) { b.addEventListener('click', function () { var n = +b.getAttribute('data-ph-zoom'); openZoom(DRESSES.filter(function (x) { return x.n === n; })[0], n); }); });
  $('[data-zoom-run]').addEventListener('click', function () { var d = list[ri]; openZoom(d, d.n); });


  /* ---------- sound: soft, made in code (no files). Only after the visitor taps, never on auto-moves.
     Speaker button in the header turns it off; the choice is remembered on that phone. ---------- */
  var AC = window.AudioContext || window.webkitAudioContext, ac = null, on = true;
  try { on = localStorage.getItem('tashaa-sound') !== 'off'; } catch (e) {}
  var sndBtn = $('[data-sound]');
  function paintBtn() { if (!sndBtn) return; sndBtn.setAttribute('aria-pressed', on); sndBtn.setAttribute('aria-label', on ? 'Sound on. Tap to turn off' : 'Sound off. Tap to turn on'); sndBtn.classList.toggle('is-off', !on); }
  paintBtn();
  function ctx() { if (!AC) return null; if (!ac) ac = new AC(); if (ac.state === 'suspended') ac.resume(); return ac; }
  function tone(c, f1, f2, t0, dur, vol, type) {
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine'; o.frequency.setValueAtTime(f1, t0); if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination); o.start(t0); o.stop(t0 + dur + 0.02);
  }
  var noiseBuf = null;
  function whoosh(c, t0, vol) {
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 0.6, c.sampleRate); var d = noiseBuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 0.9;
    f.frequency.setValueAtTime(500, t0); f.frequency.exponentialRampToValueAtTime(2600, t0 + 0.42);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.16); g.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.5);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(t0); s.stop(t0 + 0.55);
  }
  function sfx(kind) {
    if (!on) return; var c = ctx(); if (!c) return; var t = c.currentTime + 0.01;
    if (kind === 'pan') whoosh(c, t, 0.07);
    else if (kind === 'tap') tone(c, 1250, 900, t, 0.07, 0.035);
    else if (kind === 'open') { tone(c, 660, 990, t, 0.18, 0.03); }
    else if (kind === 'order') { tone(c, 1318.5, 0, t, 0.5, 0.04); tone(c, 1975.5, 0, t + 0.09, 0.6, 0.03); }
  }
  window.tashaaSfx = sfx;
  if (sndBtn) sndBtn.addEventListener('click', function () {
    on = !on; try { localStorage.setItem('tashaa-sound', on ? 'on' : 'off'); } catch (e) {}
    paintBtn(); if (on) sfx('tap');
  });
  document.addEventListener('click', function (e) {
    var t = e.target.closest('a, button, .rm'); if (!t || t === sndBtn) return;
    if (t.matches('[data-size], [data-hero-order], [data-ph-order], .ph__box, .ph__tag, .top__wa, .btn--wa')) sfx('order');
    else if (t.matches('[data-hero-next], [data-hero-prev]')) sfx('pan');
    else if (t.matches('.fab, [data-ph-zoom]')) sfx('open');
    else sfx('tap');
  }, true);

})();
