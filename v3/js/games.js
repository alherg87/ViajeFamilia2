/* Juegos y piezas interactivas: carrusel 3D, regateo, desierto, guardia, banda de jazz y comparativa. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var sfx = function (n) { V2.audio.sfx(n); };
  var rnd = function (a, b) { return a + Math.random() * (b - a); };
  V2.$ = $; V2.$$ = $$;

  V2.wire = function (root) {
    $$('.media img', root).forEach(function (img) {
      if (img._w) return; img._w = 1; var m = img.parentNode;
      function ok() { m.classList.add(img.naturalWidth > 0 ? 'loaded' : 'failed'); }
      img.addEventListener('load', ok); img.addEventListener('error', function () { m.classList.add('failed'); });
      if (img.complete && img.currentSrc) ok();
    });
  };
  function media(key, lon, alt, pos, tag) {
    return '<div class="media' + (lon ? ' lon' : '') + '"><svg class="art" aria-hidden="true"><use href="#sil-' + (lon ? 'london' : 'marrakech') + '"/></svg><img src="' + V2.IMG[key] + '" alt="' + alt + '" style="object-position:' + pos + '" decoding="async" loading="lazy"><span class="place">' + tag + '</span></div>';
  }

  /* ---------- El plan: un día por pantalla ---------- */
  function Days(id) {
    var sec = $('#' + id), box = $('.days', sec), key = box.getAttribute('data-days'), cfg = V2.DAYS[key], n = cfg.days.length, i = 0, busy = false;
    var text = $('.dtext', box), pic = $('.dmedia', box), game = null;
    function leaveGame() { if (!game) return; var h = V2.hooks[game[1]]; if (h && h.leave) h.leave(); $('#widgets').appendChild($('#' + game[0])); game = null; }
    function title(t) { var w = t.split(' '), last = w.pop(); return w.join(' ') + ' <span class="hl" style="--hl:' + cfg.hl + '">' + last + '</span>'; }
    function render() {
      var d = cfg.days[i], dots = '', L = key === 'londres' ? '-l' : '';
      for (var k = 0; k < n; k++) dots += '<i' + (k === i ? ' class="on"' : '') + '></i>';
      text.innerHTML = '<span class="stk" style="--sb:#fff">' + d.d + ' · día ' + (i + 1) + ' de ' + n + '</span><h2>' + title(d.t) + '</h2><div class="say bea"><img class="who" src="img/bea' + L + '-b.png" alt="Bea"><div class="bub"><b class="nm">Bea</b><p>' + d.b + '</p><ul class="bigplan">' + d.p.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul></div></div>' +
        '<div class="say alb"><div class="bub"><b class="nm">Alberto</b><p class="hand">' + d.n + '</p></div><img class="who" src="img/alberto' + L + '-b.png" alt="Alberto"></div>' +
        '<div class="dnav"><span class="ddots" aria-hidden="true">' + dots + '</span><button class="btn sm" data-go="next">' + V2.nextLabel() + '</button></div>';
      leaveGame(); var g = V2.GAME[key][i];
      if (g) {
        pic.innerHTML = ''; pic.appendChild($('#' + g[0])); game = g;
        var h = V2.hooks[g[1]]; if (h && h.enter) h.enter();
      } else pic.innerHTML = '<div class="bigpic">' + media(d.img, key === 'londres', d.tag, d.pos, d.tag) + '<span class="dbadge" style="--ac:' + cfg.ac + '" aria-hidden="true"><small>DÍA</small><b>' + (i + 1) + '</b></span><span class="inpic"><img src="img/mama' + L + '.png" alt="Mamá"><img src="img/papa' + L + '.png" alt="Papá"><em>' + (L ? 'Sus Majestades ya han llegado' : 'Recién llegados y ya de paseo') + '</em></span></div>';
      V2.wire(box); talk();
    }
    var ttl = null;
    function talk() {
      if (ttl) ttl.kill(); if (V2.calm) return;
      var b = $('.say.bea', text), a = $('.say.alb', text);
      ttl = gsap.timeline({ delay: 0.25 })
        .from($('.who', b), { y: 50, opacity: 0, duration: 0.35, ease: 'back.out(2)' })
        .from($('.bub', b), { scale: 0.5, opacity: 0, transformOrigin: '0% 100%', duration: 0.35, ease: 'back.out(2)' }, '-=0.15')
        .add(function () { sfx('pop'); $('.who', b).classList.add('talk'); }, '<')
        .from($$('.bub p, li', b), { x: -14, opacity: 0, duration: 0.28, stagger: 0.16 }, '-=0.1')
        .add(function () { $('.who', b).classList.remove('talk'); })
        .from($('.who', a), { x: 70, opacity: 0, rotation: 12, duration: 0.4, ease: 'back.out(2)' }, '+=0.15')
        .from($('.bub', a), { scale: 0.5, opacity: 0, transformOrigin: '100% 100%', duration: 0.4, ease: 'back.out(2.4)' }, '-=0.15')
        .add(function () { sfx('pop'); $('.who', a).classList.add('talk'); setTimeout(function () { var w = $('.say.alb .who', text); w && w.classList.remove('talk'); }, 1500); }, '<');
    }
    function show(to, dir) {
      if (busy || to < 0 || to >= n) return false;
      if (V2.calm) { i = to; V2.state.day = to; render(); V2.hud(); gsap.set(sec, { backgroundColor: cfg.bgs[i] }); return true; }
      busy = true; sfx('click');
      gsap.timeline({ onComplete: function () { busy = false; } })
        .to([text, pic], { x: -60 * dir, opacity: 0, duration: 0.2, ease: 'power2.in' })
        .add(function () { i = to; V2.state.day = to; render(); V2.hud(); })
        .to(sec, { backgroundColor: cfg.bgs[to], duration: 0.45, ease: 'power1.out' }, '>')
        .fromTo([pic, text], { x: 60 * dir, opacity: 0 }, { x: 0, opacity: 1, duration: 0.45, ease: 'power3.out', stagger: 0.07, clearProps: 'transform,opacity' }, '<');
      return true;
    }
    return {
      enter: function () { i = V2.state.day || 0; render(); gsap.set(sec, { backgroundColor: cfg.bgs[i] }); if (!V2.calm) { gsap.from(pic, { scale: 0.6, rotation: -6, opacity: 0, duration: 0.7, ease: 'back.out(1.6)', delay: 0.2, clearProps: 'transform,opacity' }); gsap.from([text.children[0], text.children[1]], { y: 26, opacity: 0, duration: 0.45, stagger: 0.07, delay: 0.1, clearProps: 'transform,opacity' }); } },
      show: show, leave: leaveGame
    };
  }
  ['m2', 'l2'].forEach(function (id) { var d = null; V2.hooks[id] = { init: function () { d = Days(id); }, enter: function () { d.enter(); }, leave: function () { d.leave(); }, show: function (to, dir) { return d.show(to, dir); } }; });

  /* ---------- Regateo ---------- */
  (function () {
    var s, o = { v: 800 };
    var lines = ['«¿Eso? ¡Tengo cinco hijos!» Pero baja.', '«Me arruinas, amigo.» Y baja otro poco.', '«Por ser vosotros…» Se lo piensa y baja.', '«Mi primo la vende más cara.» Baja igualmente.'];
    function show(txt) { $('#hSay').textContent = txt; gsap.fromTo('#hSay', { scale: 0.92 }, { scale: 1, duration: 0.35, ease: 'back.out(2.5)' }); }
    function price(p) { s.price = p; gsap.to(o, { v: p, duration: 0.5, ease: 'power2.out', onUpdate: function () { $('#hPrice').textContent = Math.round(o.v); } }); }
    function teas() { $$('#hag .teas i').forEach(function (t, i) { t.classList.toggle('off', i >= s.pat); }); }
    function reset() { s = { price: 800, secret: Math.round(rnd(26, 34)) * 10, pat: 5, done: false, left: false, final: false }; o.v = 800; $('#hPrice').textContent = 800; teas(); $('#hGo').textContent = 'Ofrecer'; show('«Para ti, amigo, precio especial.»'); }
    function deal(v) {
      s.done = true; price(v); sfx('coin'); setTimeout(function () { sfx('win'); }, 250);
      var rank = v <= 300 ? 'Leyenda del zoco' : v <= 420 ? 'Regateador digno' : v <= 600 ? 'Turista con suerte' : 'El vendedor os invita a cenar';
      show('¡Trato hecho por ' + v + ' dirhams! Nivel: ' + rank + '.');
      var r = $('#hag').getBoundingClientRect(); V2.burst(r.left + r.width / 2, r.top + 80);
    }
    function offer() {
      if (s.done) return; var v = +$('#hOffer').value;
      if (s.final) { deal(s.price); return; }
      if (v >= s.price) { deal(v); return; }
      if (v >= s.secret && s.pat <= 2) { show('«Venga, por ser vosotros.»'); deal(v); return; }
      if (v < 150) { s.pat -= 2; sfx('bad'); show('«¿' + v + '? ¡Eso no paga ni el latón!» Pierde dos vasos de paciencia.'); }
      else { s.pat -= 1; sfx('click'); show(lines[Math.floor(Math.random() * lines.length)]); }
      price(Math.max(s.secret + 20, Math.round((s.price - (s.price - v) * 0.38) / 10) * 10)); teas();
      if (s.pat <= 0) { s.final = true; $('#hGo').textContent = 'Aceptar'; setTimeout(function () { show('«Último precio: ' + s.price + '. Lo tomas o lo dejas.»'); }, 500); }
    }
    V2.hooks.m3 = {
      init: function () {
        $('#hOffer').addEventListener('input', function () { $('#hOut').textContent = this.value + ' dh'; });
        $('#hGo').onclick = offer; $('#hReset').onclick = function () { sfx('click'); reset(); };
        $('#hLeave').onclick = function () {
          if (s.done) return;
          if (s.left) { s.pat = Math.max(0, s.pat - 1); teas(); sfx('bad'); show('Ya no cuela dos veces. Y se le acaba el té.'); return; }
          s.left = true; sfx('whoosh'); price(Math.max(s.secret + 10, Math.round(s.price * 0.82 / 10) * 10)); show('«¡Amigo, amigo, vuelve!» Funciona siempre. Una vez.');
        };
        $('#hLove').onclick = function () { if (s.done) return; sfx('bad'); price(s.price + 80); show('Error de principiante: ha olido el entusiasmo y sube el precio.'); gsap.fromTo('#hag', { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.2,.25)' }); };
        reset();
      }
    };
  })();

  /* ---------- Desierto ---------- */
  (function () {
    var stops = [[17, [169, 212, 255], [255, 243, 208]], [19, [178, 190, 246], [255, 216, 160]], [20, [201, 182, 255], [255, 160, 130]], [21, [96, 90, 176], [200, 140, 190]], [22, [52, 48, 120], [96, 90, 176]]];
    var moments = [[17, 'Nos recogen en el riad. Todavía es de día.'], [18, 'Llegada al campamento y primer té mirando al Atlas.'], [19, 'Paseo en camello. Fotos obligatorias.'], [20, 'Atardecer. Aquí nadie habla durante un rato.'], [20.75, 'Cena a la luz de las velas.'], [21.75, 'Estrellas, hoguera y vuelta al riad.']];
    var modes = { priv: '<p><b>El plan.</b> Una tienda solo para nosotros cuatro.</p><ul><li>Mesa con velas y cena de tres platos</li><li>Camello al atardecer, sin colas</li><li>Silencio, que también es un lujo</li></ul>', show: '<p><b>La alternativa.</b> Campamento grande y fiesta.</p><ul><li>Música en directo y espectáculo de fuego</li><li>Más gente, más ruido y más risas</li><li>Riesgo real de que alguien acabe bailando</li></ul>' };
    var camel = null, shoot = null, lastM = '';
    function mix(a, b, k) { return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * k); }).join(',') + ')'; }
    function sky() {
      var h = +$('#hour').value, i = 0; while (i < stops.length - 2 && h > stops[i + 1][0]) i++;
      var a = stops[i], b = stops[i + 1], k = Math.max(0, Math.min(1, (h - a[0]) / (b[0] - a[0])));
      $('#sky').style.background = 'linear-gradient(' + mix(a[1], b[1], k) + ',' + mix(a[2], b[2], k) + ')';
      $('#sun').style.top = (12 + (h - 17) / 3.4 * 70) + '%'; $('#stars').style.opacity = Math.max(0, Math.min(1, (h - 20) / 1.5));
      var hh = Math.floor(h), mm = Math.round((h - hh) * 60); $('#clock').textContent = hh + ':' + (mm < 10 ? '0' : '') + mm;
      var m = moments[0][1]; moments.forEach(function (x) { if (h >= x[0]) m = x[1]; });
      if (m !== lastM) { lastM = m; $('#skySay').textContent = m; gsap.fromTo('#skySay', { y: 8, opacity: 0 }, { y: 0, opacity: 1, duration: 0.3 }); }
    }
    function setMode(m) { $('#mode').innerHTML = modes[m]; $$('[data-m]').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-m') === m ? 'true' : 'false'); }); gsap.from('#mode li', { x: -14, opacity: 0, stagger: 0.07, duration: 0.3 }); }
    V2.hooks.m4 = {
      init: function () { $('#hour').addEventListener('input', sky); $$('[data-m]').forEach(function (b) { b.onclick = function () { sfx('click'); setMode(b.getAttribute('data-m')); }; }); setMode('priv'); sky(); },
      enter: function () {
        if (V2.calm) return;
        camel = gsap.fromTo('#camel', { left: '-12%' }, { left: '104%', duration: 16, ease: 'none', repeat: -1 });
        shoot = gsap.fromTo('#shoot', { x: 0, y: 0, opacity: 0 }, { keyframes: [{ opacity: 1, duration: 0.1 }, { x: 220, y: 70, duration: 0.7, ease: 'power1.in' }, { opacity: 0, duration: 0.2 }], repeat: -1, repeatDelay: 3.5, onRepeat: function () { $('#shoot').style.visibility = +$('#hour').value >= 20.75 ? 'visible' : 'hidden'; } });
        $('#shoot').style.visibility = 'hidden';
        var o = { h: 17 }; gsap.to(o, { h: 20, duration: 2.2, delay: 0.5, ease: 'power1.inOut', onUpdate: function () { $('#hour').value = o.h; sky(); } });
      },
      leave: function () { camel && camel.kill(); shoot && shoot.kill(); }
    };
  })();

  /* ---------- Guardia ---------- */
  (function () {
    var st = { on: false, round: 0, blinkAt: 0, timers: [], hits: 0, armed: false };
    function later(f, ms) { st.timers.push(setTimeout(f, ms)); }
    function clear() { st.timers.forEach(clearTimeout); st.timers = []; }
    function say(t) { $('#gSay').textContent = t; }
    function chip(i, txt, cls) { var c = $$('#gScore i')[i]; c.textContent = txt; c.className = cls; gsap.fromTo(c, { scale: 0.6 }, { scale: 1, duration: 0.4, ease: 'back.out(3)' }); }
    function arm() {
      st.armed = true; st.blinkAt = 0; say('Intento ' + (st.round + 1) + ' de 3. No le quites ojo…');
      var fakes = Math.random() < 0.55 ? (Math.random() < 0.4 ? 2 : 1) : 0, t = rnd(1300, 3200);
      for (var i = 0; i < fakes; i++) { (function (at) { later(function () { gsap.fromTo('#gTache', { rotation: -9 }, { rotation: 0, duration: 0.5, ease: 'elastic.out(1.4,.3)' }); }, at); })(t); t += rnd(900, 2000); }
      later(function () {
        st.blinkAt = performance.now();
        gsap.timeline().to('#gEyes', { scaleY: 0.1, duration: 0.07 }).to('#gEyes', { scaleY: 1, duration: 0.1, delay: 0.16 });
        later(function () { if (st.blinkAt) end(false, 'Tarde'); }, 900);
      }, t);
    }
    function end(ok, txt) {
      clear(); st.armed = false; st.blinkAt = 0; chip(st.round, txt, ok ? 'ok' : 'ko'); if (ok) { st.hits++; sfx('ding'); } else sfx('bad');
      gsap.fromTo('#guard', { y: ok ? -10 : 0, x: ok ? 0 : -8 }, { y: 0, x: 0, duration: 0.5, ease: 'elastic.out(1.3,.3)' });
      st.round++;
      if (st.round >= 3) {
        st.on = false; $('#gNow').textContent = 'Otra ronda';
        say(['El guardia gana. Como siempre.', 'Uno de tres. El guardia ni se inmuta.', 'Dos de tres. Le habéis puesto nervioso.', 'Tres de tres. La reina os condecora.'][st.hits]);
        if (st.hits === 3) { sfx('win'); var r = $('#guardCard').getBoundingClientRect(); V2.burst(r.left + r.width / 2, r.top + 120); }
      } else later(arm, 1100);
    }
    function press() {
      V2.audio.unlock();
      if (!st.on) { clear(); st.on = true; st.round = 0; st.hits = 0; $$('#gScore i').forEach(function (c) { c.textContent = '—'; c.className = ''; }); $('#gNow').textContent = '¡Ahora!'; sfx('click'); arm(); return; }
      if (!st.armed) return;
      if (!st.blinkAt) { end(false, 'Antes'); say('Eso era el bigote. O nada.'); return; }
      var dt = performance.now() - st.blinkAt;
      if (dt <= 520) end(true, (dt / 1000).toFixed(2).replace('.', ',') + ' s'); else end(false, 'Tarde');
    }
    V2.hooks.l3 = {
      init: function () { $('#gNow').onclick = press; $('#guard').onclick = function () { if (st.on) press(); }; },
      leave: function () { clear(); st.on = false; st.armed = false; $('#gNow').textContent = 'Empezar'; say('No puede reírse ni moverse, pero parpadea. Pulsa «Empezar» y no le quites ojo.'); }
    };
  })();

  /* ---------- Jazz ---------- */
  (function () {
    var names = { bass: 'contrabajo', drums: 'batería', piano: 'piano', sax: 'saxo', trumpet: 'trompeta' }, raf = 0, live = false;
    function label() {
      var on = $$('#band button[aria-pressed="true"]').map(function (b) { return names[b.getAttribute('data-i')]; });
      $('#marqB').textContent = on.length === 0 ? 'Silencio en la sala' : on.length === 1 ? 'Solo de ' + on[0] : ['', '', 'Dúo', 'Trío', 'Cuarteto', 'Quinteto'][on.length];
      $('#marqS').textContent = on.length === 0 ? 'elige quién sube al escenario' : on.length === 1 ? 'que alguien le acompañe' : on.length === 5 ? 'la sala en pie. Papá marca el ritmo con el pie.' : on.join(' · ');
    }
    function loop() {
      if (!live) return; var J = V2.audio.jazz, now = J.now();
      while (J.cues.length && J.cues[0].t <= now) {
        var c = J.cues.shift();
        if (c.i === 'beat') $('#marq').classList.toggle('beat');
        else { var b = $('#band [data-i="' + c.i + '"]'); if (b) { b.classList.add('hit'); (function (x) { setTimeout(function () { x.classList.remove('hit'); }, 110); })(b); } }
      }
      raf = requestAnimationFrame(loop);
    }
    V2.hooks.l4 = {
      init: function () {
        $$('#band button').forEach(function (b) {
          b.onclick = function () {
            V2.audio.unlock(); var on = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', on ? 'true' : 'false');
            V2.audio.jazz.set(b.getAttribute('data-i'), on); label();
            gsap.fromTo(b, { rotation: on ? -6 : 0 }, { rotation: 0, duration: 0.5, ease: 'elastic.out(1.4,.3)' });
          };
        });
      },
      enter: function () { live = true; loop(); },
      leave: function () { live = false; cancelAnimationFrame(raf); $$('#band button').forEach(function (b) { b.setAttribute('aria-pressed', 'false'); V2.audio.jazz.on[b.getAttribute('data-i')] = false; }); V2.audio.jazz.stop(); label(); }
    };
  })();

  /* ---------- Comparativa y voto ---------- */
  V2.hooks.duelo = {
    init: function () {
      function dots(v) { var h = ''; for (var k = 0; k < 5; k++) h += '<i' + (k < v ? ' class="on"' : '') + '></i>'; return h; }
      V2.ROWS.forEach(function (r) {
        $('#cmpM').insertAdjacentHTML('beforeend', '<li><span>' + r[0] + '</span><span class="dotm" aria-label="' + r[1] + ' de 5">' + dots(r[1]) + '</span></li>');
        $('#cmpL').insertAdjacentHTML('beforeend', '<li><span>' + r[0] + '</span><span class="dotm" aria-label="' + r[2] + ' de 5">' + dots(r[2]) + '</span></li>');
      });
      $$('[data-vote]').forEach(function (b) { b.onclick = function () { V2.trip(b.getAttribute('data-vote')); }; });
    },
    enter: function () { if (!V2.calm) gsap.from('#duelo .dotm i.on', { scale: 0, duration: 0.4, ease: 'back.out(3)', stagger: 0.02, delay: 0.7 }); }
  };
})();
