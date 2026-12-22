/* පිටු ඇතුළත බටන් සඳහා සවුන්ඩ්ස් + තරු පිපිරීම + ස්වයිප් */
(function (w, d) {
  'use strict';
  var pending = null;
  var UP = '\u2713', DOWN = '\u2717';

  // මාපිතෘ රාමුවෙන් (පොත) හඬ ක්‍රියාත්මක/නිශ්ශබ්ද පණිවිඩ
  w.addEventListener('message', function (e) {
    var m = e.data;
    if (m && m.sfx === 'mute' && w.SFX) w.SFX.setMuted(!!m.v);
  });
  try { if (w.parent !== w) w.parent.postMessage({ sfx: 'ready' }, '*'); } catch (e) {}

  function btn(t) { return t && t.closest ? t.closest('button') : null; }
  function label(b) { return (b.textContent || '').replace(/\s+/g, ' ').trim(); }

  function burst(b, n, cols) {
    var r = b.getBoundingClientRect();
    var cx = r.left + r.width / 2 + w.scrollX, cy = r.top + r.height / 2 + w.scrollY;
    for (var i = 0; i < n; i++) {
      var s = d.createElement('span');
      s.className = 'fx-star'; s.textContent = '\u2605';
      var a = (Math.PI * 2 * i) / n + Math.random() * 0.5, dist = 34 + Math.random() * 34;
      s.style.left = cx + 'px'; s.style.top = cy + 'px';
      s.style.color = cols[i % cols.length];
      s.style.setProperty('--dx', Math.cos(a) * dist + 'px');
      s.style.setProperty('--dy', Math.sin(a) * dist - 14 + 'px');
      d.body.appendChild(s);
      (function (el) { setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 900); })(s);
    }
  }
  var COLS = ['#ff5252', '#ffb300', '#43a047', '#1e88e5', '#8e24aa', '#ff7043'];

  function pulse(b, cls) {
    b.classList.remove('fx-yes', 'fx-no');
    void b.offsetWidth; b.classList.add(cls);
    setTimeout(function () { b.classList.remove(cls); }, 600);
  }
  function vib(p) { try { if (navigator.vibrate) navigator.vibrate(p); } catch (e) {} }

  d.addEventListener('pointerdown', function (e) {
    var b = btn(e.target);
    if (b && !b.disabled && w.SFX) w.SFX.play('tap');
  }, true);

  d.addEventListener('change', function (e) {
    if (e.target && e.target.tagName === 'SELECT' && w.SFX) w.SFX.play('tap');
  }, true);

  d.addEventListener('click', function (e) {
    var b = btn(e.target);
    if (!b || b.disabled || !w.SFX) return;
    pending = { b: b, next: /වෙනත්|ගැටළුව|උදාහරණ/.test(label(b)), good: 0, bad: 0, pos: 0, neg: 0 };
    setTimeout(finish, 60);
  }, true);

  // පිටු සමහරක් "හරි/වැරදි" සලකුණු SVG ලෙස c හා w විචල්‍ය මගින් ලියයි
  function sig(h) {
    if (typeof h !== 'string' || h.indexOf('<svg') < 0) return null;
    try { var t = d.createElement('div'); t.innerHTML = h; return t.innerHTML; } catch (e) { return null; }
  }
  function count(hay, needle) { var n = 0, i = 0; while ((i = hay.indexOf(needle, i)) >= 0) { n++; i += needle.length; } return n; }
  function scan(txt, html) {
    if (!pending) return;
    var g = txt.split(UP).length - 1, bd = txt.split(DOWN).length - 1;
    if (html) {
      var sc = sig(w.c), sw = sig(w.w);
      if (sc && sc !== sw) g += count(html, sc);
      if (sw && sc !== sw) bd += count(html, sw);
    }
    pending.good += g; pending.bad += bd;
    if (!g && !bd) {
      if (/නොවේ|නැත\./.test(txt)) pending.neg++;
      else if (/ශ්‍රේඪියකි|ශ්‍රේඨියකි|ඇත\./.test(txt)) pending.pos++;
    }
  }
  new MutationObserver(function (list) {
    if (!pending) return;
    list.forEach(function (m) {
      for (var i = 0; i < m.addedNodes.length; i++) { var n = m.addedNodes[i]; scan(n.textContent || '', n.nodeType === 1 ? n.outerHTML : ''); }
      if (m.type === 'characterData') scan(m.target.data || '', '');
    });
  }).observe(d.documentElement, { childList: true, subtree: true, characterData: true });

  function finish() {
    var p = pending; pending = null;
    if (!p) return;
    var tot = p.good + p.bad;
    if (tot) {
      var r = p.good / tot;
      if (r === 1) { SFX.play('good'); burst(p.b, 9, COLS); pulse(p.b, 'fx-yes'); vib(25); }
      else if (r >= 0.5) { SFX.play('ok'); burst(p.b, 5, COLS); pulse(p.b, 'fx-yes'); }
      else { SFX.play('bad'); pulse(p.b, 'fx-no'); vib([40, 40, 40]); }
    } else if (p.neg) { SFX.play('hmm'); pulse(p.b, 'fx-no'); }
    else if (p.pos) { SFX.play('good'); burst(p.b, 7, COLS); pulse(p.b, 'fx-yes'); }
    else if (p.next) { SFX.play('next'); }
    else { SFX.play('reveal'); burst(p.b, 5, COLS); }
  }

  // ස්වයිප්: වමට/දකුණට අදින්න → පිටු මාරුව (පිටුවේ තිරස් අතට අදින්නට නැති විට පමණි)
  var sx = 0, sy = 0, st = 0, ok = false;
  d.addEventListener('touchstart', function (e) {
    var t = e.touches[0]; sx = t.clientX; sy = t.clientY; st = Date.now();
    ok = e.touches.length === 1 && !/^(INPUT|TEXTAREA|SELECT|BUTTON)$/.test(e.target.tagName);
  }, { passive: true });
  d.addEventListener('touchend', function (e) {
    if (!ok) return;
    var t = e.changedTouches[0], dx = t.clientX - sx, dy = t.clientY - sy;
    if (Date.now() - st > 650 || Math.abs(dx) < 80 || Math.abs(dy) > 45) return;
    if (d.documentElement.scrollWidth > d.documentElement.clientWidth + 4) return;
    try { w.parent.postMessage({ nav: dx < 0 ? 'next' : 'back' }, '*'); } catch (er) {}
  }, { passive: true });
})(window, document);
