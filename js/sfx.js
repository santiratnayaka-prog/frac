/* සවුන්ඩ්ස් - WebAudio මගින් ජනිත කරන ලද ශබ්ද (ගොනු අවශ්‍ය නැත) */
(function (w) {
  'use strict';
  var ctx = null, master = null, muted = false, noiseBuf = null;
  try { muted = localStorage.getItem('shr_mute') === '1'; } catch (e) {}

  function ac() {
    if (!ctx) {
      var C = w.AudioContext || w.webkitAudioContext;
      if (!C) return null;
      try {
        ctx = new C();
        master = ctx.createGain(); master.gain.value = 0.55;
        var comp = ctx.createDynamicsCompressor();
        master.connect(comp); comp.connect(ctx.destination);
      } catch (e) { ctx = null; return null; }
    }
    if (ctx.state === 'suspended') { try { ctx.resume(); } catch (e) {} }
    return ctx;
  }

  // f: hz, t: start offset (s), d: duration, o: {type, vol, to (slide target hz), at (attack)}
  function tone(c, f, t, d, o) {
    o = o || {};
    var t0 = c.currentTime + t + 0.005;
    var osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t0);
    if (o.to) osc.frequency.exponentialRampToValueAtTime(o.to, t0 + d);
    var v = o.vol == null ? 0.4 : o.vol, at = o.at || 0.008;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(v, t0 + at);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    osc.connect(g); g.connect(master);
    osc.start(t0); osc.stop(t0 + d + 0.03);
  }
  function whoosh(c, t, d, f1, f2, vol) {
    if (!noiseBuf) {
      noiseBuf = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
      var a = noiseBuf.getChannelData(0);
      for (var i = 0; i < a.length; i++) a[i] = Math.random() * 2 - 1;
    }
    var t0 = c.currentTime + t + 0.005;
    var s = c.createBufferSource(); s.buffer = noiseBuf; s.loop = true;
    var bp = c.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 2.5;
    bp.frequency.setValueAtTime(f1, t0);
    bp.frequency.exponentialRampToValueAtTime(f2, t0 + d);
    var g = c.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(vol || 0.5, t0 + d * 0.4);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + d);
    s.connect(bp); bp.connect(g); g.connect(master);
    s.start(t0); s.stop(t0 + d + 0.05);
  }

  var C5 = 523.25, E5 = 659.25, G5 = 783.99, C6 = 1046.5, E6 = 1318.5, G6 = 1568;
  var S = {
    // බටන් එබූ විට: සුළු "පොප්"
    tap:   function (c) { tone(c, 480, 0, 0.07, { vol: 0.28, to: 820 }); },
    // නිවැරදියි: ඉහළට යන සංගීත ස්වර + දිලිසීම
    good:  function (c) {
      [C5, E5, G5, C6].forEach(function (f, i) { tone(c, f, i * 0.085, 0.28, { type: 'triangle', vol: 0.38 }); });
      tone(c, E6, 0.34, 0.35, { vol: 0.16 }); tone(c, G6, 0.40, 0.4, { vol: 0.12 });
    },
    // අඩක් හරි
    ok:    function (c) { tone(c, E5, 0, 0.2, { type: 'triangle', vol: 0.36 }); tone(c, G5, 0.11, 0.3, { type: 'triangle', vol: 0.36 }); },
    // වැරදියි: මෘදු "බූන්" (බය නොවන)
    bad:   function (c) { tone(c, 392, 0, 0.2, { type: 'triangle', vol: 0.34, to: 330 }); tone(c, 294, 0.17, 0.34, { type: 'triangle', vol: 0.34, to: 220 }); },
    // "නොවේ" යන පිළිතුරු
    hmm:   function (c) { tone(c, 440, 0, 0.16, { type: 'triangle', vol: 0.3 }); tone(c, 349, 0.14, 0.26, { type: 'triangle', vol: 0.3 }); },
    // වෙනත් පද / අලුත් ගැටලුව
    next:  function (c) { whoosh(c, 0, 0.16, 500, 2600, 0.35); tone(c, 330, 0.02, 0.12, { vol: 0.3, to: 700 }); tone(c, 520, 0.12, 0.16, { vol: 0.3, to: 1000 }); },
    // සොයන්න / පිළිතුර පෙන්වීම
    reveal:function (c) { [988, 1319, 1568].forEach(function (f, i) { tone(c, f, i * 0.06, 0.22, { vol: 0.26 }); }); tone(c, 2093, 0.2, 0.3, { vol: 0.1 }); },
    // පිටු හැරවීම් (විකල්ප)
    flip:  function (c) { whoosh(c, 0, 0.22, 900, 3000, 0.4); },
    on:    function (c) { tone(c, 660, 0, 0.1, { vol: 0.3 }); tone(c, 990, 0.08, 0.14, { vol: 0.3 }); }
  };

  w.SFX = {
    play: function (name) {
      if (muted || !S[name]) return;
      var c = ac(); if (!c) return;
      try { S[name](c); } catch (e) {}
    },
    setMuted: function (m) {
      muted = !!m;
      try { localStorage.setItem('shr_mute', muted ? '1' : '0'); } catch (e) {}
    },
    isMuted: function () { return muted; },
    unlock: function () { ac(); },
    // පරීක්ෂණ සඳහා: ශබ්ද නාම
    names: Object.keys(S)
  };
  // මුල්ම ස්පර්ශයෙන් ශ්‍රව්‍ය පද්ධතිය අවදි කරන්න (iOS/Android)
  ['pointerdown', 'touchstart', 'keydown'].forEach(function (ev) {
    w.addEventListener(ev, function () { ac(); }, { once: true, capture: true, passive: true });
  });
})(window);
