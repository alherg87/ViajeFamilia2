/* Director de escena: navegación, transiciones, portada, vale, globo, portadas de destino, confeti y el viaje final. */
(function () {
  var $ = V2.$, $$ = V2.$$, calm = V2.calm = !!(window.matchMedia && matchMedia('(prefers-reduced-motion:reduce)').matches);
  var sfx = function (n) { V2.audio.sfx(n); }, rnd = function (a, b) { return a + Math.random() * (b - a); };
  gsap.registerPlugin(SplitText);
  var NAMES = { intro: 'Portada', vale: 'El vale', globo: 'El mapa', m1: 'Marrakech', m9: 'Marrakech · los viajeros', l9: 'Londres · los viajeros', m2: 'Marrakech · el plan', m3: 'Marrakech · el regateo', m4: 'Marrakech · el desierto', m5: 'Marrakech · la maleta', l1: 'Londres', l2: 'Londres · el plan', l3: 'Londres · el guardia', l4: 'Londres · el jazz', l5: 'Londres · la maleta', duelo: 'La votación' };
  var VEIL = { m1: ['#E2683C', '#fff', 'Rumbo a', 'Marrakech'], l1: ['#E8352B', '#fff', 'Rumbo a', 'Londres'], duelo: ['#FFD84D', '#24172E', 'Y ahora…', '¿Dónde nos vamos?'], globo: ['#A9D4FF', '#24172E', 'De vuelta al', 'mapa'] };
  var cur = null, busy = false, lx = null, ly = null;

  /* Recorrido de cada capítulo: cada juego va justo después de su día */
  var CH = { m: [['m1'], ['m9'], ['m2', 0], ['m2', 1], ['m2', 2], ['m2', 3]], l: [['l1'], ['l9'], ['l2', 0], ['l2', 1], ['l2', 2], ['l2', 3]] };
  var LABEL = { m9: 'Conocer a los viajeros →', l9: 'Conocer a los viajeros →', m2: 'Día siguiente →', l2: 'Día siguiente →', m3: 'Al zoco, a regatear →', m4: 'Al desierto →', m5: 'A hacer la maleta →', l3: 'A Buckingham →', l4: 'Al club de jazz →', l5: 'A hacer la maleta →' };
  var pos = 0;
  function chap(id) { return /^[ml]\d$/.test(id || '') ? id[0] : null; }
  function locate(id, day) { var list = CH[chap(id)]; for (var i = 0; i < list.length; i++) if (list[i][0] === id && (list[i][1] === undefined || list[i][1] === (day || 0))) return i; return 0; }
  V2.nextLabel = function () { var c = chap(cur), t = c && CH[c][pos + 1], v = V2.state.visited; if (t) return LABEL[t[0]]; return (c === 'm' ? v.l : v.m) ? 'A votar →' : 'Ver el otro destino →'; };
  function nextOf(id) {
    var v = V2.state.visited;
    if (id === 'intro') return 'vale'; if (id === 'vale') return 'globo'; if (id === 'duelo') return null;
    if (id === 'globo') return !v.m ? 'm1' : !v.l ? 'l1' : 'duelo';
    return null;
  }
  function prevOf(id) { return id === 'vale' ? 'intro' : id === 'globo' ? 'vale' : id === 'duelo' ? 'globo' : null; }
  function step(dir) {
    if (busy) return;
    var c = chap(cur);
    if (!c) { if (dir > 0) go(nextOf(cur)); else go(prevOf(cur), { back: true }); return; }
    var list = CH[c], np = pos + dir, v = V2.state.visited;
    if (np < 0) { go('globo', { back: true }); return; }
    if (np >= list.length) { v[c] = true; go(v.m && v.l ? 'duelo' : 'globo'); return; }
    var t = list[np];
    if (t[0] === cur) { if (V2.hooks[cur].show(t[1], dir)) pos = np; return; }
    go(t[0], { back: dir < 0, day: t[1] });
  }
  function hud() {
    var name = NAMES[cur], c = chap(cur);
    if (cur === 'm2' || cur === 'l2') name = (c === 'm' ? 'Marrakech' : 'Londres') + ' · ' + V2.DAYS[c === 'm' ? 'marrakech' : 'londres'].days[V2.state.day || 0].d.toLowerCase();
    $('#where').textContent = name; $('#prev').disabled = cur === 'intro'; $('#next').disabled = cur === 'duelo';
    if (cur === 'm5') V2.state.visited.m = true; if (cur === 'l5') V2.state.visited.l = true;
  }
  V2.hud = hud;
  function enterAnim(sc) {
    if (calm) return;
    var tl = gsap.timeline();
    $$('[data-split]', sc).forEach(function (h) { if (h._w) tl.from(h._w, { yPercent: 120, opacity: 0, rotation: 6, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.06, clearProps: 'transform,opacity' }, 0.08); });
    $$('[data-chars]', sc).forEach(function (h) { if (h._c) tl.from(h._c, { yPercent: 60, opacity: 0, scale: 0.4, rotation: function () { return rnd(-25, 25); }, duration: 0.8, ease: 'back.out(2)', stagger: 0.06, clearProps: 'transform,opacity' }, 0.12); });
    var pops = $$('.pop', sc), rises = $$('.rise', sc);
    if (pops.length) tl.from(pops, { scale: 0.4, opacity: 0, duration: 0.55, ease: 'back.out(1.7)', stagger: 0.07, clearProps: 'transform,opacity' }, 0.25);
    if (rises.length) tl.from(rises, { y: 26, opacity: 0, duration: 0.5, stagger: 0.06, clearProps: 'transform,opacity' }, 0.3);
  }
  function go(id, o) {
    if (!id || busy || id === cur) return;
    o = o || {}; V2.state.back = !!o.back; V2.state.day = o.day || 0; if (chap(id)) pos = locate(id, o.day); var from = cur ? $('#' + cur) : null, to = $('#' + id), prev = cur;
    if (prev && V2.hooks[prev] && V2.hooks[prev].leave) V2.hooks[prev].leave();
    function activate() { to.classList.add('on'); to.scrollTop = 0; cur = V2.state.cur = id; hud(); if (V2.hooks[id] && V2.hooks[id].enter) V2.hooks[id].enter(); enterAnim(to); }
    if (calm || !from) { if (from) from.classList.remove('on'); activate(); return; }
    busy = true;
    var v = VEIL[id], veil = v && !(id === 'globo' && (prev === 'vale' || prev === 'intro'));
    if (veil) {
      var W = innerWidth, H = innerHeight, x = lx === null ? W / 2 : lx, y = ly === null ? H / 2 : ly, R = Math.ceil(Math.hypot(Math.max(x, W - x), Math.max(y, H - y))) + 20, el = $('#veil');
      el.style.setProperty('--vbg', v[0]); el.style.setProperty('--vfg', v[1]); $('#veilS').textContent = v[2]; $('#veilB').textContent = v[3];
      sfx('whoosh');
      gsap.timeline({ onComplete: function () { el.style.display = 'none'; busy = false; } })
        .set(el, { display: 'grid', yPercent: 0, clipPath: 'circle(0px at ' + x + 'px ' + y + 'px)' })
        .to(el, { clipPath: 'circle(' + R + 'px at ' + x + 'px ' + y + 'px)', duration: 0.6, ease: 'power3.inOut' })
        .fromTo('#veil .vl', { scale: 0.6, opacity: 0 }, { scale: 1, opacity: 1, duration: 0.5, ease: 'back.out(2)' }, 0.2)
        .fromTo('#veil .vplane', { x: 0, y: 0, rotation: 0 }, { x: W + 300, y: -40, rotation: -8, duration: 1.2, ease: 'power2.inOut' }, 0.1)
        .add(function () { from.classList.remove('on'); activate(); }, 0.65)
        .to(el, { yPercent: -100, duration: 0.65, ease: 'power3.inOut' }, 1.2);
    } else {
      var dir = o.back ? -1 : 1;
      gsap.set(to, { xPercent: 100 * dir }); activate(); sfx('click');
      gsap.to(from, { xPercent: -100 * dir, duration: 0.65, ease: 'power3.inOut' });
      gsap.to(to, { xPercent: 0, duration: 0.65, ease: 'power3.inOut', onComplete: function () { from.classList.remove('on'); gsap.set([from, to], { clearProps: 'transform' }); busy = false; } });
      gsap.fromTo('#fly', { x: dir > 0 ? 0 : innerWidth + 240, y: 0, opacity: 1, scaleX: dir, rotation: -6 * dir }, { x: dir > 0 ? innerWidth + 240 : 0, y: -30, rotation: 6 * dir, duration: 0.95, ease: 'power1.inOut', onComplete: function () { gsap.set('#fly', { opacity: 0 }); } });
    }
    lx = ly = null;
  }
  V2.go = go;

  /* ---------- Confeti ---------- */
  var fx = $('#fx'), fc = fx.getContext('2d'), bits = [], fxOn = false;
  V2.burst = function (bx, by, n) {
    if (calm) return; var cols = ['#FF5B3A', '#FFD84D', '#FFB3CF', '#8EE3C8', '#A9D4FF', '#C9B6FF', '#FFFFFF'];
    if (!fxOn) { fx.width = innerWidth; fx.height = innerHeight; }
    for (var i = 0; i < (n || 130); i++) bits.push({ x: bx, y: by, vx: rnd(-9, 9), vy: rnd(-16, -3), s: rnd(8, 16), c: cols[i % 7], r: rnd(0, 6), vr: rnd(-0.3, 0.3), k: i % 3 });
    if (!fxOn) { fxOn = true; requestAnimationFrame(tick); }
  };
  function tick() {
    fc.clearRect(0, 0, fx.width, fx.height);
    bits = bits.filter(function (p) { return p.y < fx.height + 30; });
    bits.forEach(function (p) {
      p.vy += 0.33; p.vx *= 0.99; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      fc.save(); fc.translate(p.x, p.y); fc.rotate(p.r); fc.fillStyle = p.c; fc.strokeStyle = '#24172E'; fc.lineWidth = 1.8; fc.beginPath();
      if (p.k === 0) fc.rect(-p.s / 2, -p.s / 3, p.s, p.s * 0.66); else if (p.k === 1) fc.arc(0, 0, p.s / 2.2, 0, 6.2832);
      else { for (var j = 0; j < 10; j++) { var rr = j % 2 ? p.s * 0.3 : p.s * 0.7, a = j * Math.PI / 5; fc.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); } fc.closePath(); }
      fc.fill(); fc.stroke(); fc.restore();
    });
    if (bits.length) requestAnimationFrame(tick); else { fxOn = false; fc.clearRect(0, 0, fx.width, fx.height); }
  }

  /* ---------- Partículas: nieve en la portada y lluvia con paraguas en Londres ---------- */
  function Particles(cv, kind) {
    var c = cv.getContext('2d'), ps = [], live = false, raf = 0, W = 0, H = 0, mx = -999, my = -999;
    function size() { W = cv.width = cv.clientWidth; H = cv.height = cv.clientHeight; }
    function spawn(top) { return kind === 'snow' ? { x: rnd(0, W), y: top ? -10 : rnd(0, H), r: rnd(3, 7), vy: rnd(0.4, 1.3), vx: rnd(-0.3, 0.3), a: rnd(0.5, 0.95) } : { x: rnd(0, W), y: top ? -20 : rnd(0, H), l: rnd(10, 18), vy: rnd(7, 11) }; }
    function loop() {
      if (!live) return; c.clearRect(0, 0, W, H);
      var ux = mx, uy = my - 70, ur = 86;
      ps.forEach(function (p, i) {
        if (kind === 'snow') {
          var dx = p.x - mx, dy = p.y - my, d = Math.hypot(dx, dy); if (d < 90) { p.x += dx / d * 2.2; p.y += dy / d * 2.2; }
          p.x += p.vx; p.y += p.vy; c.globalAlpha = p.a; c.fillStyle = '#fff'; c.strokeStyle = '#24172E'; c.lineWidth = 2; c.beginPath(); c.arc(p.x, p.y, p.r, 0, 7); c.fill(); c.stroke();
        } else {
          p.y += p.vy; p.x -= 1.2;
          if (mx > -900 && Math.abs(p.x - ux) < ur && p.y > uy - 46 && p.y < uy) { ps[i] = spawn(true); return; }
          c.globalAlpha = 0.55; c.strokeStyle = '#1E2B78'; c.lineWidth = 2.4; c.lineCap = 'round'; c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - 2, p.y + p.l); c.stroke();
        }
        if (p.y > H + 20 || p.x < -20) ps[i] = spawn(true);
      });
      c.globalAlpha = 1;
      if (kind === 'rain' && mx > -900) {
        c.strokeStyle = '#24172E'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(ux, uy); c.lineTo(ux, uy + 78); c.arc(ux - 10, uy + 78, 10, 0, Math.PI, false); c.stroke();
        c.fillStyle = '#E8352B'; c.beginPath(); c.arc(ux, uy, ur, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
        c.fillStyle = '#FFD84D'; c.beginPath(); c.moveTo(ux - ur / 3, uy); c.quadraticCurveTo(ux, uy - ur * 1.7, ux + ur / 3, uy); c.closePath(); c.fill(); c.stroke();
      }
      raf = requestAnimationFrame(loop);
    }
    cv.parentNode.addEventListener('pointermove', function (e) { var r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; });
    return { start: function () { if (calm) return; size(); ps = []; for (var i = 0; i < (kind === 'snow' ? 34 : 110); i++) ps.push(spawn(false)); live = true; cancelAnimationFrame(raf); loop(); }, stop: function () { live = false; cancelAnimationFrame(raf); } };
  }

  /* ---------- Portada ---------- */
  (function () {
    var snow, bob, opened = false;
    function open() {
      V2.audio.unlock();
      if (opened || calm) { opened = true; go('vale'); return; }
      opened = true; bob && bob.kill(); sfx('jingle');
      gsap.timeline()
        .to('#suitWrap', { keyframes: [{ rotation: -8, x: -5, duration: 0.07 }, { rotation: 7, x: 5, duration: 0.07 }, { rotation: -6, x: -3, duration: 0.07 }, { rotation: 5, x: 3, duration: 0.07 }, { rotation: 0, x: 0, y: 0, duration: 0.07 }], repeat: 1 })
        .add(function () { $('#intro').classList.add('popped'); $('#bubble').textContent = '¡Tachán! ¡Feliz Navidad!'; sfx('pop'); var r = $('#suitStage').getBoundingClientRect(); V2.burst(r.left + r.width / 2, r.top + r.height * 0.25, 170); })
        .to('#suitWrap', { keyframes: [{ scaleX: 1.1, scaleY: 0.88, duration: 0.1 }, { y: -40, scaleX: 0.94, scaleY: 1.07, duration: 0.22, ease: 'power2.out' }, { y: 0, scaleX: 1.07, scaleY: 0.93, duration: 0.2, ease: 'power2.in' }, { scaleX: 1, scaleY: 1, duration: 0.15 }] })
        .to('#popTicket', { top: '-17%', rotation: -6, duration: 0.8, ease: 'back.out(2)' }, '<')
        .to('#bubble', { y: -10, rotation: -3, duration: 0.4, ease: 'back.out(2)' }, '<')
        .add(function () { go('vale'); }, '+=1.1');
    }
    V2.hooks.intro = {
      init: function () { snow = Particles($('#snow'), 'snow'); $('#openBtn').onclick = open; $('#suitStage').onclick = open; },
      enter: function () { snow.start(); if (!calm && !opened) bob = gsap.to('#suitWrap', { y: -12, rotation: 2, duration: 1.2, yoyo: true, repeat: -1, ease: 'sine.inOut', delay: 1 }); },
      leave: function () { snow.stop(); bob && bob.kill(); }
    };
  })();

  /* ---------- El vale: billete que se inclina en 3D ---------- */
  V2.hooks.vale = {
    init: function () {
      $('#vale').addEventListener('pointermove', function (e) {
        if (calm) return; var dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
        gsap.to('#ticket', { rotationY: dx * 16, rotationX: -dy * 12, duration: 0.5, ease: 'power2.out' });
      });
      $('#vale').addEventListener('pointerleave', function () { gsap.to('#ticket', { rotationY: 0, rotationX: 0, duration: 0.8, ease: 'elastic.out(1,.5)' }); });
    },
    enter: function () { if (!calm) gsap.fromTo('#ticket', { rotationY: -24, rotationX: 10 }, { rotationY: 0, rotationX: 0, duration: 1.4, ease: 'elastic.out(1,.55)', delay: 0.3 }); }
  };

  /* ---------- El globo ---------- */
  (function () {
    var flying = false;
    function pick(k) {
      if (busy || flying) return; flying = true; V2.audio.unlock(); sfx('whoosh');
      $('#globoSay').textContent = 'Rumbo a ' + V2.DEST[k].name + '…';
      if (calm) { flying = false; go(k === 'marrakech' ? 'm1' : 'l1'); return; }
      V2.Globe.fly(k, function () { flying = false; go(k === 'marrakech' ? 'm1' : 'l1'); });
    }
    V2.hooks.globo = {
      init: function () { V2.Globe.init($('#globe')); V2.Globe.onPick = pick; $$('[data-pick]').forEach(function (b) { b.onclick = function () { pick(b.getAttribute('data-pick')); }; }); },
      enter: function () {
        var v = V2.state.visited; flying = false; V2.Globe.start(); V2.Globe.reset();
        $('[data-pick="marrakech"]').classList.toggle('done', v.m); $('[data-pick="londres"]').classList.toggle('done', v.l);
        $('#globoSay').textContent = v.m && v.l ? 'Ya habéis visto los dos. Podéis repasar alguno o ir a votar.' : v.m ? 'Marrakech, visto. Ahora toca asomarse a Londres.' : v.l ? 'Londres, visto. Ahora toca asomarse a Marrakech.' : 'Girad el mundo con el dedo y tocad un destino. Se pueden mirar los dos antes de votar.';
      },
      leave: function () { V2.Globe.stop(); }
    };
  })();

  /* ---------- Portadas de destino: paralaje y lluvia ---------- */
  (function () {
    var rain;
    function par(e) {
      if (calm || (cur !== 'm1' && cur !== 'l1')) return; var dx = e.clientX / innerWidth - 0.5, dy = e.clientY / innerHeight - 0.5;
      $$('#' + cur + ' .par').forEach(function (el) { var d = +el.getAttribute('data-depth'); gsap.to(el, { x: -dx * d, y: -dy * d * 0.5, duration: 0.6, ease: 'power2.out' }); });
    }
    V2.hooks.m1 = { init: function () { window.addEventListener('pointermove', par); } };
    V2.hooks.l1 = { init: function () { rain = Particles($('#rain'), 'rain'); }, enter: function () { rain.start(); }, leave: function () { rain.stop(); } };
  })();

  /* ---------- El viaje final ---------- */
  (function () {
    var tl = null, clouds = [];
    function close() { tl && tl.kill(); clouds.forEach(function (c) { c.kill(); }); clouds = []; $('#trip').classList.remove('on'); }
    V2.trip = function (k) {
      var d = V2.DEST[k], trip = $('#trip'), plane = $('#tplane'), W = innerWidth, H = innerHeight;
      close(); V2.audio.unlock();
      trip.style.setProperty('--tsky', d.sky); trip.style.setProperty('--tsilc', d.silc);
      $('#tsilUse').setAttribute('href', d.sil); $('#tName').textContent = d.name; $('#tP').textContent = d.msg; $('#tLabel').textContent = 'Embarcando: mamá, papá, Alberto y Bea';
      $('#voteSay').textContent = '¡Team ' + d.name + '! Avisad a Alberto y Bea.';
      $$('.tpax img').forEach(function (im, i) { im.src = 'img/' + ['mama', 'papa', 'alberto', 'bea'][i] + (k === 'londres' ? '-l' : '') + '.png'; });
      trip.classList.add('on');
      gsap.set('.tpax', { display: 'flex' }); gsap.set('.tpax li', { x: 0, y: 0, scale: 1, opacity: 1 }); gsap.set('.tw', { scale: 0 }); gsap.set(plane, { x: 0, y: 0, rotation: 0 });
      gsap.set('.tdest', { opacity: 0 }); gsap.set('.tsil', { yPercent: 125 }); gsap.set('.tground', { backgroundColor: '#CFE3F7' }); gsap.set('#tMsg', { visibility: 'hidden', scale: 0.5, opacity: 0 }); gsap.set('#tLabel', { opacity: 1 });
      if (calm) { gsap.set('.tdest', { opacity: 1 }); gsap.set('.tsil', { yPercent: 0 }); gsap.set('.tw', { scale: 1 }); gsap.set('.tpax', { display: 'none' }); gsap.set('#tMsg', { visibility: 'visible', scale: 1, opacity: 1 }); gsap.set('#tLabel', { opacity: 0 }); return; }
      $$('.tcloud').forEach(function (c, i) { clouds.push(gsap.fromTo(c, { x: W * 1.1 }, { x: -W * 0.3, duration: 17 + i * 6, ease: 'none', repeat: -1 }).progress(0.25 + i * 0.4)); });
      var pax = $$('.tpax li'), tw = $$('.tw'), pr = plane.getBoundingClientRect();
      tl = gsap.timeline(); sfx('click');
      pax.forEach(function (li, i) {
        var r = li.getBoundingClientRect(), dx = pr.left + pr.width * 0.45 - r.left, at = 0.5 + i * 0.43;
        tl.to(li, { keyframes: [{ x: dx * 0.5, y: -80, scale: 0.9, duration: 0.27, ease: 'power1.out' }, { x: dx, y: -34, scale: 0.2, opacity: 0, duration: 0.27, ease: 'power1.in' }] }, at)
          .to(tw[i], { scale: 1, duration: 0.4, ease: 'back.out(3)' }, at + 0.4).add(function () { sfx('pop'); }, at + 0.4);
      });
      tl.add(function () { $('#tLabel').textContent = 'Despegando…'; sfx('whoosh'); }, 2.7)
        .to(plane, { keyframes: [{ x: W * 0.12, y: -H * 0.06, rotation: -9, duration: 0.6, ease: 'power1.in' }, { x: W * 1.3, y: -H * 0.72, rotation: -14, duration: 1.1, ease: 'power1.in' }] }, 2.7)
        .add(function () { $('#tLabel').textContent = 'Aterrizando en ' + d.name + '…'; }, 4.5)
        .to('.tdest', { opacity: 1, duration: 0.9 }, 4.5).to('.tsil', { yPercent: 0, duration: 1.1, ease: 'back.out(1.2)' }, 4.5).to('.tground', { backgroundColor: d.gr, duration: 0.9 }, 4.5)
        .set(plane, { x: -W * 1.4, y: -H * 0.62, rotation: 12 }, 4.5)
        .to(plane, { keyframes: [{ x: -W * 0.08, y: -H * 0.03, rotation: 4, duration: 1.6, ease: 'power2.out' }, { x: 0, y: 0, rotation: 0, duration: 0.4, ease: 'power1.out' }] }, 4.55)
        .add(function () { sfx('thud'); }, 6.5)
        .set('#tMsg', { visibility: 'visible' }, 6.7).to('#tMsg', { scale: 1, opacity: 1, duration: 0.6, ease: 'back.out(1.8)' }, 6.7).to('#tLabel', { opacity: 0, duration: 0.3 }, 6.7)
        .add(function () { sfx('win'); V2.burst(W / 2, H * 0.38, 220); }, 6.8);
    };
    $('#tripClose').onclick = function () { sfx('click'); close(); };
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
  })();

  /* ---------- Arranque ---------- */
  $$('[data-split]').forEach(function (h) { try { h._w = new SplitText(h, { type: 'words' }).words; } catch (e) { } });
  $$('[data-chars]').forEach(function (h) { try { h._c = new SplitText(h, { type: 'chars' }).chars; } catch (e) { } });
  V2.wire(document);
  Object.keys(V2.hooks).forEach(function (k) { if (V2.hooks[k].init) V2.hooks[k].init(); });
  document.addEventListener('pointerdown', function (e) { lx = e.clientX; ly = e.clientY; V2.audio.unlock(); }, true);
  document.addEventListener('click', function (e) { var b = e.target.closest('[data-go]'); if (!b) return; var v = b.getAttribute('data-go'); if (v === 'next') step(1); else go(v); });
  $('#next').onclick = function () { step(1); };
  $('#prev').onclick = function () { step(-1); };
  $('#btnMap').onclick = function () { go('globo'); };
  $('#btnSnd').onclick = function () { var on = !V2.audio.on; V2.audio.set(on); this.setAttribute('aria-pressed', on ? 'true' : 'false'); this.textContent = 'Sonido: ' + (on ? 'sí' : 'no'); if (on) sfx('pop'); };
  document.addEventListener('keydown', function (e) {
    if ((e.target && e.target.type === 'range') || $('#trip').classList.contains('on')) return;
    if (e.key === 'ArrowRight' || e.key === 'PageDown') { e.preventDefault(); lx = ly = null; step(1); }
    if (e.key === 'ArrowLeft' || e.key === 'PageUp') { e.preventDefault(); lx = ly = null; step(-1); }
  });
  go('intro');
})();
