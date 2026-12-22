(function (w, d) {
  'use strict';
  var $ = function (id) { return d.getElementById(id); };
  var D = w.BOOK_DATA;                 // {toc:[[title,page]], pages:[n,...], sectionAt:{...}}
  var INLINE = w.BOOK_INLINE || null;  // ඉන්ලයින් (තනි ගොනු) අනුවාදය සඳහා

  // පිටු අනුපිළිවෙල: කවරය, පටුන, පෙරවදන, ක්‍රියාකාරකම් පිටු, සම්බන්ධ කිරීම, පිටකවරය
  var SEQ = [{ t: 'cover' }, { t: 'toc' }, { t: 'pref' }];
  D.pages.forEach(function (n) { SEQ.push({ t: 'p', n: n }); });
  SEQ.push({ t: 'contact' }, { t: 'back' });
  var TOTAL = SEQ.length, cur = 0;

  var frame = $('frame'), pg = $('pg'), nat = $('native'), stage = $('stage');
  var SVG = {
    first: '<svg viewBox="0 0 32 32"><path d="M8 6v20M26 6L14 16l12 10z"/></svg>',
    back:  '<svg viewBox="0 0 32 32"><path d="M21 6L10 16l11 10"/></svg>',
    toc:   '<svg viewBox="0 0 32 32"><path d="M6 9h20M6 16h20M6 23h20"/></svg>',
    next:  '<svg viewBox="0 0 32 32"><path d="M11 6l11 10-11 10"/></svg>',
    last:  '<svg viewBox="0 0 32 32"><path d="M24 6v20M6 6l12 10L6 26z"/></svg>'
  };
  $('bFirst').innerHTML = SVG.first; $('bBack').innerHTML = SVG.back; $('bToc').innerHTML = SVG.toc;
  $('bNext').innerHTML = SVG.next; $('bLast').innerHTML = SVG.last;

  // ---- ශබ්ද ----
  var flipA = [mk('flip'), mk('flip2')];
  function mk(k) {
    var src = INLINE ? INLINE.snd[k] : 'sounds/' + k + '.mp3';
    var a = new Audio(); a.preload = 'auto'; a.src = src; return a;
  }
  function flip(which) {
    if (SFX.isMuted()) return;
    var a = flipA[which]; try { a.currentTime = 0; var p = a.play(); if (p && p.catch) p.catch(function () { SFX.play('flip'); }); } catch (e) { SFX.play('flip'); }
  }
  function setSnd() {
    var m = SFX.isMuted(); $('snd').classList.toggle('muted', m);
    $('snd').setAttribute('aria-label', m ? 'හඬ ක්‍රියාත්මක කරන්න' : 'හඬ නිශ්ශබ්ද කරන්න');
    try { if (pg.contentWindow) pg.contentWindow.postMessage({ sfx: 'mute', v: m }, '*'); } catch (e) {}
  }
  $('snd').addEventListener('click', function () {
    var m = !SFX.isMuted(); SFX.setMuted(m); setSnd(); if (!m) SFX.play('on');
  });

  // ---- පිටු ප්‍රදර්ශනය ----
  function fit() {
    var w2 = frame.clientWidth, h2 = frame.clientHeight;
    var k = Math.max(0.5, w2) / 440;
    pg.style.transform = 'scale(' + k + ')';
    pg.style.height = (h2 / k) + 'px';
  }
  w.addEventListener('resize', fit); w.addEventListener('orientationchange', fit);

  function pageHTML(n) {  // තනි ගොනු අනුවාදයේ srcdoc නිර්මාණය
    return INLINE.pages[n].split('@@LIBS@@').join(INLINE.libs);
  }
  function show(i, dir, quiet) {
    i = Math.max(0, Math.min(TOTAL - 1, i));
    if (i === cur && !quiet && pg.dataset.ready) return;
    var item = SEQ[i], was = cur;
    cur = i;
    if (item.t === 'p') {
      nat.style.display = 'none'; pg.style.display = 'block'; fit();
      pg.dataset.ready = '1';
      if (INLINE) pg.srcdoc = pageHTML(item.n); else pg.src = 'pages/page' + item.n + '.html';
    } else {
      pg.style.display = 'none'; pg.removeAttribute('src'); pg.removeAttribute('srcdoc'); pg.dataset.ready = '1';
      nat.style.display = 'block'; nat.innerHTML = renderNat(item); nat.scrollTop = 0; hookNat();
    }
    $('pgno').innerHTML = (i + 1) + ' <small>/ ' + TOTAL + '</small>';
    $('bFirst').disabled = $('bBack').disabled = i === 0;
    $('bNext').disabled = $('bLast').disabled = i === TOTAL - 1;
    try { localStorage.setItem('shr_pos', String(i)); } catch (e) {}
    if (dir && stage.animate) {
      try { stage.animate([{ transform: 'translateX(' + (dir > 0 ? 36 : -36) + 'px)', opacity: 0.2 }, { transform: 'none', opacity: 1 }], { duration: 240, easing: 'ease-out' }); } catch (e) {}
    }
  }
  pg.addEventListener('load', setSnd);

  var COLS = ['#ef5350', '#ff9800', '#43a047', '#1e88e5', '#8e24aa', '#00acc1'];
  function renderNat(it) {
    if (it.t === 'cover') return '<div class="nat cover" style=\'--bg:url(' + img('back') + ')\'><img src="' + img('back') + '" alt="' + D.title + '"></div>';
    if (it.t === 'back') return '<div class="nat backcov" style=\'--bg:url(' + img('back2') + ')\'><img src="' + img('back2') + '" alt=""></div>';
    if (it.t === 'contact') return '<div class="nat contact"><img src="' + img('call') + '" alt="සම්බන්ධ කර ගැනීමට"></div>';
    if (it.t === 'pref') return '<div class="nat pref"><h1>පෙරවදන</h1><p>' + D.preface + '</p><p class="by">උපාලි ජිනතිස්ස.</p></div>';
    // පටුන
    var h = '<div class="nat"><h1>පටුන</h1>';
    D.sections.forEach(function (sc, si) {
      var end = si + 1 < D.sections.length ? D.sections[si + 1].at : D.toc.length;
      h += '<div class="sec">' + sc.title + '</div><ul class="toc">';
      for (var idx = sc.at; idx < end; idx++) {
        var r = D.toc[idx];
        h += '<li><button data-go="' + r[1] + '"><span class="chip" style="background:' + COLS[idx % COLS.length] + '">' + (idx + 1) + '</span><span>' + r[0] + '</span></button></li>';
      }
      h += '</ul>';
    });
    return h + '<button id="install" type="button">ෆෝන් එකේ ස්ථාපනය කරන්න</button><p id="install-help" class="install-help" role="status" aria-live="polite"></p></div>';
  }
  function img(k) { return INLINE ? INLINE.img[k] : 'images/' + { back: 'back.jpg', back2: 'back2.jpg', call: 'call.jpg' }[k]; }
  function isInstalled() {
    return !!((w.matchMedia && w.matchMedia('(display-mode: standalone)').matches) || w.navigator.standalone);
  }
  function showInstallHelp() {
    var help = $('install-help');
    if (!help) return;
    var appleMobile = /iPhone|iPad|iPod/i.test(w.navigator.userAgent) ||
      (w.navigator.platform === 'MacIntel' && w.navigator.maxTouchPoints > 1);
    help.textContent = appleMobile
      ? 'Safari හි Share බොත්තම තට්ටු කර “Add to Home Screen” තෝරන්න.'
      : 'බ්‍රවුසර මෙනුවෙන් “Install app” හෝ “Add to Home screen” තෝරන්න.';
  }
  function installApp() {
    var ib = $('install');
    if (!deferred) { showInstallHelp(); return; }
    var promptEvent = deferred;
    deferred = null;
    ib.disabled = true;
    promptEvent.prompt().then(function () {
      return promptEvent.userChoice;
    }).then(function (choice) {
      ib.disabled = false;
      if (choice.outcome === 'accepted') ib.style.display = 'none';
      else showInstallHelp();
    }).catch(function (error) {
      ib.disabled = false;
      console.error('App installation prompt failed:', error);
      showInstallHelp();
    });
  }
  function hookNat() {
    Array.prototype.forEach.call(nat.querySelectorAll('[data-go]'), function (b) {
      b.addEventListener('click', function () { go(SEQ.findIndex(function (s) { return s.t === 'p' && s.n === +b.dataset.go; }), 'jump'); });
      b.addEventListener('pointerdown', function () { SFX.play('tap'); });
    });
    var ib = $('install');
    if (ib && !isInstalled()) { ib.style.display = 'block'; ib.onclick = installApp; }
  }

  // ---- සංචලනය ----
  function go(i, how) {
    if (i < 0) return;
    var dir = i > cur ? 1 : -1;
    if (how === 'step') flip(0); else if (how === 'jump') flip(1);
    show(i, dir);
  }
  function bind(id, fn) { $(id).addEventListener('click', fn); }
  bind('bFirst', function () { go(0, 'jump'); });
  bind('bLast',  function () { go(TOTAL - 1, 'jump'); });
  bind('bBack',  function () { go(cur - 1, 'step'); });
  bind('bNext',  function () { go(cur + 1, 'step'); });
  bind('bToc',   function () { go(1, 'jump'); });
  w.addEventListener('keydown', function (e) {
    if (/^(INPUT|TEXTAREA)$/.test((e.target || {}).tagName || '')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') go(cur + 1, 'step');
    else if (e.key === 'ArrowLeft' || e.key === 'PageUp') go(cur - 1, 'step');
  });
  // පිටුව තුළ සිට ස්වයිප් පණිවිඩ
  w.addEventListener('message', function (e) {
    if (e.source !== pg.contentWindow) return;
    var m = e.data || {};
    if (m.sfx === 'ready') setSnd();
    else if (m.nav === 'next') go(cur + 1, 'step');
    else if (m.nav === 'back') go(cur - 1, 'step');
  });
  // කවරය මත ස්වයිප්
  var tx = 0, ty = 0;
  nat.addEventListener('touchstart', function (e) { tx = e.touches[0].clientX; ty = e.touches[0].clientY; }, { passive: true });
  nat.addEventListener('touchend', function (e) {
    var dx = e.changedTouches[0].clientX - tx, dy = e.changedTouches[0].clientY - ty;
    if (Math.abs(dx) > 80 && Math.abs(dy) < 45) go(cur + (dx < 0 ? 1 : -1), 'step');
  }, { passive: true });

  var deferred = null;
  w.addEventListener('beforeinstallprompt', function (e) {
    e.preventDefault();
    deferred = e;
    var ib = $('install');
    if (ib && !isInstalled()) ib.style.display = 'block';
  });
  w.addEventListener('appinstalled', function () {
    deferred = null;
    var ib = $('install');
    if (ib) ib.style.display = 'none';
  });

  if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) {
    w.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  setSnd();
  var start = 0;
  try { var p = parseInt(localStorage.getItem('shr_pos'), 10); if (p > 0 && p < TOTAL) start = p; } catch (e) {}
  var hm = /^#(\d+)$/.exec(location.hash || ''); if (hm) start = Math.min(TOTAL - 1, +hm[1] - 1);
  show(start, 0, true);
  new ResizeObserver(fit).observe(frame);
})(window, document);
