/* Sonido generado por código (Web Audio): efectos y un cuarteto de jazz que toca en directo. Sin archivos de audio. */
(function () {
  var A = V2.audio = { on: true, ctx: null, master: null };
  function ctx() {
    if (!A.ctx) {
      var C = window.AudioContext || window.webkitAudioContext;
      if (!C) return null;
      try { A.ctx = new C(); } catch (e) { return null; }
      A.master = A.ctx.createGain(); A.master.gain.value = A.on ? 0.5 : 0; A.master.connect(A.ctx.destination);
    }
    if (A.ctx.state === 'suspended') A.ctx.resume();
    return A.ctx;
  }
  A.unlock = ctx;
  A.set = function (on) { A.on = on; if (A.master) A.master.gain.value = on ? 0.5 : 0; };
  var hz = function (m) { return 440 * Math.pow(2, (m - 69) / 12); };

  function tone(f, t0, dur, type, vol, f2, lp) {
    var c = A.ctx, o = c.createOscillator(), g = c.createGain(), out = g;
    o.type = type || 'sine'; o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol || 0.3, t0 + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g);
    if (lp) { var fl = c.createBiquadFilter(); fl.type = 'lowpass'; fl.frequency.value = lp; g.connect(fl); out = fl; }
    out.connect(A.master); o.start(t0); o.stop(t0 + dur + 0.03);
  }
  var nbuf = null;
  function noise(t0, dur, vol, hp) {
    var c = A.ctx;
    if (!nbuf) { nbuf = c.createBuffer(1, c.sampleRate, c.sampleRate); var d = nbuf.getChannelData(0); for (var i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    var s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = nbuf; f.type = 'highpass'; f.frequency.value = hp || 1000;
    g.gain.setValueAtTime(vol, t0); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(A.master); s.start(t0); s.stop(t0 + dur + 0.02);
  }

  A.sfx = function (name) {
    if (!A.on) return; var c = ctx(); if (!c) return; var t = c.currentTime;
    if (name === 'pop') tone(320, t, 0.13, 'sine', 0.35, 760);
    else if (name === 'click') tone(880, t, 0.04, 'square', 0.07);
    else if (name === 'whoosh') { noise(t, 0.55, 0.16, 500); tone(200, t, 0.5, 'sine', 0.08, 900); }
    else if (name === 'coin') { tone(988, t, 0.08, 'square', 0.1); tone(1319, t + 0.08, 0.24, 'square', 0.1); }
    else if (name === 'bad') tone(190, t, 0.28, 'sawtooth', 0.12, 105);
    else if (name === 'win') [523, 659, 784, 1047].forEach(function (f, i) { tone(f, t + i * 0.09, 0.24, 'triangle', 0.22); });
    else if (name === 'thud') tone(120, t, 0.14, 'sine', 0.35, 60);
    else if (name === 'ding') tone(1568, t, 0.5, 'sine', 0.18);
    else if (name === 'jingle') [1319, 1568, 1319, 1568, 2093].forEach(function (f, i) { tone(f, t + i * 0.11, 0.2, 'sine', 0.14); });
  };

  /* ---- Jazz: Dm7 | G7 | Cmaj7 | A7, con swing ---- */
  var J = A.jazz = { on: {}, timer: null, cues: [] };
  var BPM = 128, BEAT = 60 / BPM, SW = BEAT * 0.64;
  var BARS = [
    { root: 38, third: 3, chord: [53, 57, 60, 64] },
    { root: 43, third: 4, chord: [53, 57, 59, 64] },
    { root: 36, third: 4, chord: [52, 55, 59, 62] },
    { root: 45, third: 4, chord: [49, 55, 59, 64] }
  ];
  var SCALE = [62, 64, 65, 67, 69, 72, 74, 76, 77];
  var next = 0, bar = 0, beat = 0, saxPos = 4, saxPlan = [], trpPlan = [];
  function cue(t, inst) { J.cues.push({ t: t, i: inst }); }
  function planBar() {
    saxPlan = []; trpPlan = [];
    if (Math.random() < 0.7) for (var b = 0; b < 4; b++) { if (Math.random() < 0.8) saxPlan.push(b); if (Math.random() < 0.55) saxPlan.push(b + 0.64); }
    if (bar % 2 === 1 || saxPlan.length < 3) { trpPlan.push(0); if (Math.random() < 0.6) trpPlan.push(2); if (Math.random() < 0.4) trpPlan.push(3.64); }
  }
  function schedule(t) {
    var B = BARS[bar % 4], nx = BARS[(bar + 1) % 4];
    if (beat === 0) planBar();
    if (J.on.bass) { var n = [B.root, B.root + B.third, B.root + 7, nx.root - 1][beat]; tone(hz(n), t, BEAT * 0.92, 'triangle', 0.5, null, 700); cue(t, 'bass'); }
    if (J.on.drums) {
      noise(t, 0.07, 0.07, 7000); cue(t, 'drums');
      if (beat === 1 || beat === 3) { noise(t + SW, 0.05, 0.05, 7000); noise(t, 0.03, 0.09, 3500); }
      if (beat === 0) tone(90, t, 0.13, 'sine', 0.3, 48);
    }
    if (J.on.piano && (beat === 0 || beat === 1)) {
      var pt = beat === 0 ? t : t + SW;
      if (beat === 0 || Math.random() < 0.8) { B.chord.forEach(function (m) { tone(hz(m), pt, 0.42, 'triangle', 0.075); tone(hz(m), pt, 0.3, 'sine', 0.05); }); cue(pt, 'piano'); }
    }
    if (J.on.sax) saxPlan.forEach(function (p) { if (Math.floor(p) === beat) { var at = t + (p % 1 ? SW : 0); saxPos = Math.max(0, Math.min(SCALE.length - 1, saxPos + [-2, -1, -1, 1, 1, 2][Math.floor(Math.random() * 6)])); tone(hz(SCALE[saxPos] - 12), at, BEAT * 0.55, 'sawtooth', 0.11, null, 1500); cue(at, 'sax'); } });
    if (J.on.trumpet) trpPlan.forEach(function (p) { if (Math.floor(p) === beat) { var at = t + (p % 1 ? SW : 0), m = SCALE[3 + Math.floor(Math.random() * 6)]; tone(hz(m), at, BEAT * 1.1, 'square', 0.06, null, 2400); cue(at, 'trumpet'); } });
    cue(t, 'beat');
  }
  function tick() {
    var c = A.ctx; if (!c) return;
    while (next < c.currentTime + 0.14) { schedule(next); next += BEAT; beat = (beat + 1) % 4; if (beat === 0) bar++; }
  }
  J.set = function (inst, on) {
    J.on[inst] = on;
    var any = Object.keys(J.on).some(function (k) { return J.on[k]; });
    if (any && !J.timer) { var c = ctx(); if (!c) return; next = c.currentTime + 0.08; bar = 0; beat = 0; J.timer = setInterval(tick, 25); tick(); }
    if (!any) J.stop();
  };
  J.stop = function () { if (J.timer) { clearInterval(J.timer); J.timer = null; } J.cues = []; };
  J.now = function () { return A.ctx ? A.ctx.currentTime : 0; };
})();
