/* Kid-friendly helpers: synthesized sounds + touch support + feedback detection.
   Works offline (no audio files). Used by the book shell and by every page. */
(function () {
  'use strict';
  var AC = window.AudioContext || window.webkitAudioContext;
  var ctx = null, master = null, muted = false;
  try { muted = localStorage.getItem('gb_mute') === '1'; } catch (e) {}

  function getCtx() {
    if (!AC) return null;
    if (!ctx) {
      try {
        ctx = new AC();
        master = ctx.createGain(); master.gain.value = 0.85;
        var comp = ctx.createDynamicsCompressor();
        master.connect(comp); comp.connect(ctx.destination);
      } catch (e) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended' && ctx.resume) { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  var PENTA = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

  function tone(f, t, d, o) {
    o = o || {};
    var c = ctx, osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t + d);
    var v = o.vol == null ? 0.25 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.a || 0.008));
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    osc.connect(g); g.connect(master);
    osc.start(t); osc.stop(t + d + 0.05);
  }
  function noise(t, d, vol, f0, f1) {
    var c = ctx, n = Math.max(1, Math.floor(c.sampleRate * d));
    var buf = c.createBuffer(1, n, c.sampleRate), data = buf.getChannelData(0);
    for (var i = 0; i < n; i++) data[i] = Math.random() * 2 - 1;
    var src = c.createBufferSource(); src.buffer = buf;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.2;
    bp.frequency.setValueAtTime(f0, t); bp.frequency.exponentialRampToValueAtTime(f1, t + d);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol, t + d * 0.35);
    g.gain.exponentialRampToValueAtTime(0.0001, t + d);
    src.connect(bp); bp.connect(g); g.connect(master);
    src.start(t); src.stop(t + d + 0.05);
  }

  var S = {
    pop: function (t, i) { var f = PENTA[(i || 0) % 8]; tone(f, t, 0.16, { to: f * 1.6, vol: 0.28 }); tone(f * 2, t, 0.08, { type: 'triangle', vol: 0.08 }); },
    note: function (t, i) { var f = PENTA[(i || 0) % 8]; tone(f, t, 0.35, { type: 'triangle', vol: 0.28, a: 0.01 }); tone(f * 2, t, 0.2, { vol: 0.07 }); },
    low: function (t) { tone(262, t, 0.25, { type: 'triangle', vol: 0.28 }); },
    bloop: function (t, i) { var f = 330 + ((i || 0) % 6) * 60; tone(f, t, 0.13, { to: f * 2.1, vol: 0.26 }); },
    tick: function (t) { tone(1200, t, 0.05, { type: 'square', vol: 0.06 }); },
    ding: function (t) { [0, 2, 3, 5].forEach(function (k, j) { tone(PENTA[k], t + j * 0.085, 0.4, { type: 'triangle', vol: 0.26 }); tone(PENTA[k] * 2, t + j * 0.085, 0.3, { vol: 0.06 }); }); },
    oops: function (t) { tone(330, t, 0.22, { to: 247, type: 'triangle', vol: 0.3 }); tone(247, t + 0.2, 0.34, { to: 175, type: 'triangle', vol: 0.3 }); },
    fanfare: function (t) {
      [0, 2, 3, 5, 3, 5, 7].forEach(function (k, j) { tone(PENTA[k], t + j * 0.11, 0.42, { type: 'triangle', vol: 0.26 }); });
      [0, 2, 4].forEach(function (k) { tone(PENTA[k], t + 0.8, 0.9, { type: 'sine', vol: 0.18 }); });
    },
    whoosh: function (t, dir) { var up = dir >= 0; noise(t, 0.22, 0.22, up ? 500 : 1800, up ? 1800 : 500); tone(up ? 440 : 700, t, 0.18, { to: up ? 700 : 440, vol: 0.08 }); },
    sweep: function (t, dir) { var up = dir >= 0; for (var j = 0; j < 6; j++) tone(PENTA[up ? j : 5 - j], t + j * 0.05, 0.16, { type: 'triangle', vol: 0.18 }); },
    bell: function (t) { tone(784, t, 0.5, { vol: 0.24 }); tone(1046.5, t + 0.1, 0.6, { vol: 0.22 }); },
    pick: function (t) { tone(440, t, 0.1, { to: 880, vol: 0.22 }); },
    drop: function (t) { tone(520, t, 0.12, { to: 260, vol: 0.26 }); noise(t, 0.06, 0.1, 1200, 400); }
  };

  function play(name, arg) {
    if (muted || !S[name]) return;
    var c = getCtx(); if (!c) return;
    try { S[name](c.currentTime + 0.01, arg); } catch (e) {}
  }
  window.KidSound = {
    play: play,
    isMuted: function () { return muted; },
    setMuted: function (m) { muted = !!m; try { localStorage.setItem('gb_mute', muted ? '1' : '0'); } catch (e) {} },
    unlock: getCtx
  };

  function unlock() { getCtx(); }
  ['pointerdown', 'touchstart', 'mousedown', 'keydown'].forEach(function (ev) { document.addEventListener(ev, unlock, { capture: true, passive: true }); });

  window.addEventListener('message', function (e) {
    var d = e.data;
    if (d && typeof d === 'object' && 'kidMute' in d) muted = !!d.kidMute;
  });

  if (window.__KID_PAGE === false) return; /* the shell only needs the sounds */

  /* ---------- everything below runs inside each lesson page ---------- */
  /* Some lessons depended on a helper file that was not in the zip (move / point / test ...).
     These small stand-ins show the (x, y) of the dot you touch, so the lessons still work. */
  var NS = 'http://www.w3.org/2000/svg';
  function axes(svg) {
    if (svg.__kidAx) return svg.__kidAx;
    var ax = 0, ay = 0, ls = svg.querySelectorAll('line'), i, l, sw;
    for (i = 0; i < ls.length; i++) {
      l = ls[i];
      sw = parseFloat(l.style.strokeWidth || l.getAttribute('stroke-width') || '0');
      if (sw >= 2) {
        if (l.getAttribute('y1') === l.getAttribute('y2')) ay = parseFloat(l.getAttribute('y1'));
        else if (l.getAttribute('x1') === l.getAttribute('x2')) ax = parseFloat(l.getAttribute('x1'));
      }
    }
    var xs = [], cs = svg.querySelectorAll('circle[onclick]');
    for (i = 0; i < cs.length; i++) { var v = parseFloat(cs[i].getAttribute('cx')); if (xs.indexOf(v) < 0) xs.push(v); }
    xs.sort(function (a, b) { return a - b; });
    var unit = xs.length > 1 ? xs[1] - xs[0] : 25;
    return (svg.__kidAx = { x: ax, y: ay, u: unit || 25 });
  }
  function kidHover(me) {
    try {
      var svg = me && me.ownerSVGElement; if (!svg) return;
      var g = svg.querySelector('#kidHover');
      if (!g) { g = document.createElementNS(NS, 'g'); g.id = 'kidHover'; g.setAttribute('pointer-events', 'none'); svg.appendChild(g); }
      var a = axes(svg), cx = parseFloat(me.getAttribute('cx')), cy = parseFloat(me.getAttribute('cy'));
      var gx = Math.round((cx - a.x) / a.u * 100) / 100, gy = Math.round((a.y - cy) / a.u * 100) / 100;
      var w = parseFloat(svg.getAttribute('width')) || 300, left = cx > w - 70;
      g.innerHTML = '<line x1="' + cx + '" y1="' + cy + '" x2="' + cx + '" y2="' + a.y + '" stroke="#3b82f6" stroke-width="2" stroke-dasharray="5,5"/>' +
        '<line x1="' + cx + '" y1="' + cy + '" x2="' + a.x + '" y2="' + cy + '" stroke="#3b82f6" stroke-width="2" stroke-dasharray="5,5"/>' +
        '<circle cx="' + cx + '" cy="' + cy + '" r="5" fill="#ff6b6b" stroke="#fff" stroke-width="2"/>' +
        '<text x="' + (left ? cx - 6 : cx + 6) + '" y="' + (cy - 7) + '" text-anchor="' + (left ? 'end' : 'start') + '" font-size="13" font-weight="700" fill="#26304a" stroke="#fff" stroke-width="3" paint-order="stroke">(' + gx + ', ' + gy + ')</text>';
    } catch (e) {}
  }
  var rc = Node.prototype.removeChild;
  Node.prototype.removeChild = function (c) { if (!c) return c; return rc.call(this, c); };
  window.addEventListener('DOMContentLoaded', function () {
    ['lod', 'out', 'outt', 'test', 'ups2', 'down', 'up', 'down2', 'up2'].forEach(function (n) { if (!(n in window)) window[n] = function () {}; });
    var hadMove = typeof window.move === 'function';
    if (!('move' in window)) window.move = kidHover;
    if (!('point' in window)) window.point = function (me) { try { (hadMove ? window.move : kidHover)(me); } catch (e) {} };
    if (hadMove) {
      var om = window.move; /* a few pages also call move(event) from a wrapper span: ignore that */
      window.move = function (a) { if (a && a.nodeType === undefined && a.type && a.target) return; return om.apply(this, arguments); };
    }
  });

  function digitIndex(b) {
    var t = (b.textContent || '').trim();
    if (/^[1-8]$/.test(t)) return parseInt(t, 10) - 1;
    return -1;
  }
  var rnd = 0;
  document.addEventListener('pointerdown', function (e) {
    var el = e.target; if (!el || !el.closest) return;
    var b = el.closest('button');
    if (b) {
      if (b.disabled) { play('tick'); return; }
      var di = digitIndex(b);
      if (di >= 0) play('note', di);
      else if ((b.textContent || '').trim() === '0') play('low');
      else { rnd = (rnd + 3) % 8; play('pop', rnd); }
      return;
    }
    if (el.closest('.dragme')) { return; }
    var s = el.closest('circle[onclick],rect[onclick],path[onclick],g[onclick],polygon[onclick],line[onclick],ellipse[onclick]');
    if (s) { rnd = (rnd + 1) % 6; play('bloop', rnd); return; }
    if (el.closest('[onclick]')) { rnd = (rnd + 2) % 8; play('pop', rnd); return; }
    if (el.closest('select,input')) play('tick');
  }, true);
  document.addEventListener('change', function (e) {
    if (e.target && e.target.tagName === 'SELECT') play('note', 2 + ((e.target.selectedIndex || 0) % 5));
  }, true);

  /* ---------- touch support for drag & pan (the pages were made for a mouse) ---------- */
  function fire(type, target, t) {
    var ev;
    try {
      ev = new MouseEvent(type, { bubbles: true, cancelable: true, view: window, clientX: t.clientX, clientY: t.clientY, screenX: t.screenX, screenY: t.screenY, button: 0, buttons: type === 'mouseup' ? 0 : 1 });
    } catch (err) { return; }
    target.dispatchEvent(ev);
  }
  var drag = null, panMoved = false;
  document.addEventListener('touchstart', function (e) {
    if (e.touches.length !== 1) { drag = null; return; }
    var t = e.touches[0], el = e.target;
    if (!el || !el.closest) return;
    if (el.closest('.dragme')) {
      drag = { kind: 'mouse', el: el };
      e.preventDefault();
      play('pick');
      fire('mousedown', el, t);
      return;
    }
    var ds = el.closest('.dragscroll');
    if (ds) { drag = { kind: 'pan', el: ds, x: t.clientX, y: t.clientY }; panMoved = false; }
  }, { passive: false, capture: true });
  document.addEventListener('touchmove', function (e) {
    if (!drag) return;
    var t = e.touches[0];
    if (drag.kind === 'mouse') {
      e.preventDefault();
      fire('mousemove', document.documentElement, t);
    } else {
      var dx = t.clientX - drag.x, dy = t.clientY - drag.y;
      if (Math.abs(dx) + Math.abs(dy) > 4) panMoved = true;
      drag.el.scrollLeft -= dx; drag.el.scrollTop -= dy;
      drag.x = t.clientX; drag.y = t.clientY;
    }
  }, { passive: false, capture: true });
  function endTouch(e) {
    if (!drag) return;
    var t = (e.changedTouches && e.changedTouches[0]) || { clientX: 0, clientY: 0, screenX: 0, screenY: 0 };
    if (drag.kind === 'mouse') {
      e.preventDefault();
      fire('mouseup', document.documentElement, t);
      play('drop');
    }
    drag = null;
  }
  document.addEventListener('touchend', endTouch, { passive: false, capture: true });
  document.addEventListener('touchcancel', endTouch, { passive: false, capture: true });
  document.addEventListener('click', function (e) {
    if (panMoved) { panMoved = false; e.stopPropagation(); e.preventDefault(); }
  }, true);
  /* mouse users: pick/drop sounds for draggable items */
  document.addEventListener('mousedown', function (e) {
    if (e.isTrusted && e.target.closest && e.target.closest('.dragme')) play('pick');
  }, true);

  /* ---------- right / wrong answer detection -> happy or "oops" sound ---------- */
  var events = [], timer = 0, counters = new Map();
  function push(kind, el) {
    events.push({ k: kind, el: el });
    if (!timer) timer = setTimeout(flush, 90);
  }
  function stars(el) {
    if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var x = innerWidth / 2, y = innerHeight / 3;
    try {
      if (el && el.getBoundingClientRect && document.documentElement.contains(el)) {
        var r = el.getBoundingClientRect();
        if (r.width || r.height) { x = r.left + r.width / 2; y = r.top + r.height / 2; }
      }
    } catch (e) {}
    x = Math.max(24, Math.min(innerWidth - 24, x)); y = Math.max(24, Math.min(innerHeight - 24, y));
    var chars = ['⭐', '✨', '🌟', '⭐', '✨'];
    for (var i = 0; i < 9; i++) {
      var s = document.createElement('span');
      s.className = 'kid-star'; s.textContent = chars[i % chars.length];
      var a = (Math.PI * 2 * i) / 9 + Math.random() * 0.4, d = 40 + Math.random() * 40;
      s.style.left = x + 'px'; s.style.top = y + 'px';
      s.style.setProperty('--dx', Math.cos(a) * d + 'px');
      s.style.setProperty('--dy', Math.sin(a) * d - 20 + 'px');
      document.body.appendChild(s);
      (function (n) { setTimeout(function () { if (n.parentNode) n.parentNode.removeChild(n); }, 1000); })(s);
    }
  }
  function flush() {
    timer = 0;
    var ev = events; events = [];
    var good = 0, bad = 0, last = null, great = false;
    ev.forEach(function (x) { if (x.k === 'great') great = true; else if (x.k === 'good') { good++; last = x.el; } else bad++; });
    if (great) { play('fanfare'); stars(last); setTimeout(function () { stars(null); }, 250); return; }
    if (good && good >= bad) { play('ding'); stars(last); }
    else if (bad) play('oops');
  }
  function classify(n) {
    if (!n || n.nodeType !== 1) return;
    var i, p, l, d;
    p = n.tagName === 'path' ? [n] : (n.querySelectorAll ? n.querySelectorAll('path') : []);
    for (i = 0; i < p.length; i++) {
      d = (p[i].getAttribute('d') || '').replace(/\s+/g, ' ');
      if (d.indexOf('M0,10 3,18') === 0 || d.indexOf('M150,80 155,85') === 0) return push('good', n);
      if (d.indexOf('M0,0 Q6,8') === 0 || d.indexOf('M150,70 165,85') === 0) return push('bad', n);
    }
    l = n.tagName === 'line' ? [n] : (n.querySelectorAll ? n.querySelectorAll('line') : []);
    for (i = 0; i < l.length; i++) {
      var k = [l[i].getAttribute('x1'), l[i].getAttribute('y1'), l[i].getAttribute('x2'), l[i].getAttribute('y2')].join(',');
      if (k === '12,25,5,10') return push('good', n);
      if (k === '10,5,25,25') return push('bad', n);
    }
  }
  function counter(el) {
    for (var up = 0; el && el.nodeType && up < 3; up++, el = el.parentElement) {
      if (el.nodeType !== 1) continue;
      if (el === document.body || el === document.documentElement) return;
      var txt = el.textContent || '';
      if (txt.indexOf('පිළිතුරු ගණන') > -1) {
        var m = txt.match(/ගණන\s*:-\s*(\d+)/g);
        if (!m || m.length < 2) return;
        var c = parseInt(m[0].replace(/\D+/g, ''), 10), w = parseInt(m[1].replace(/\D+/g, ''), 10);
        var prev = counters.get(el) || [0, 0];
        if (c > prev[0]) push('good', el); else if (w > prev[1]) push('bad', el);
        counters.set(el, [c, w]);
        return;
      }
    }
  }
  var lastMarks = 0;
  function marks() {
    var m = document.getElementById('marks');
    if (!m) return;
    var v = parseInt(m.textContent, 10);
    if (!isNaN(v)) { if (v >= 100 && lastMarks < 100) push('great', m); lastMarks = v; }
  }
  window.addEventListener('DOMContentLoaded', function () {
    if (!window.MutationObserver) return;
    new MutationObserver(function (recs) {
      recs.forEach(function (r) {
        if (r.type === 'childList') {
          for (var i = 0; i < r.addedNodes.length; i++) classify(r.addedNodes[i]);
          counter(r.target); marks();
        } else if (r.type === 'characterData') { counter(r.target.parentElement); marks(); }
      });
    }).observe(document.body, { childList: true, subtree: true, characterData: true });
  });
})();
