/* La maleta con física (Matter.js): las compras se arrastran, se lanzan, rebotan y pesan. */
(function () {
  var M = window.Matter, $ = V2.$, LIM = 23;
  function Pack(el) {
    var key = el.getAttribute('data-pack'), cfg = V2.GOODS[key], engine, things = [], raf = 0, live = false, bag, wasOver = false, lastThud = 0, mouse;
    var meter = $('[data-meter="' + key + '"]'), say = $('[data-say="' + key + '"]');
    function build() {
      el.innerHTML = ''; things = []; wasOver = false;
      var W = el.clientWidth, H = el.clientHeight;
      engine = M.Engine.create(); engine.gravity.y = 1.1;
      var st = { isStatic: true, friction: 0.8 }, bw = Math.min(W * 0.4, 250), bh = H * 0.52, bx = W - bw - 22, by = H - 14;
      bag = { x: bx, y: by - bh, w: bw, h: bh };
      var shelfW = Math.max(120, bx - 40), shelfY = H * 0.46;
      M.Composite.add(engine.world, [
        M.Bodies.rectangle(W / 2, H + 24, W * 2, 50, st), M.Bodies.rectangle(-24, H / 2, 50, H * 3, st), M.Bodies.rectangle(W + 24, H / 2, 50, H * 3, st), M.Bodies.rectangle(W / 2, -260, W * 2, 50, st),
        M.Bodies.rectangle(bx, by - bh / 2, 10, bh, st), M.Bodies.rectangle(bx + bw, by - bh / 2, 10, bh, st), M.Bodies.rectangle(bx + bw / 2, by, bw, 12, st),
        M.Bodies.rectangle(14 + shelfW / 2, shelfY, shelfW, 8, st)
      ]);
      var b = document.createElement('div'); b.className = 'bag'; b.style.cssText = 'left:' + bx + 'px;top:' + (by - bh) + 'px;width:' + bw + 'px;height:' + bh + 'px'; el.appendChild(b);
      var s = document.createElement('div'); s.className = 'shelf'; s.style.cssText = 'left:14px;top:' + (shelfY - 3) + 'px;width:' + shelfW + 'px'; el.appendChild(s);
      cfg.items.forEach(function (it, i) {
        var w = Math.max(62, it[0].length * 7.4 + 22), h = 40;
        var body = M.Bodies.rectangle(30 + w / 2 + (i % 3) * (shelfW - w - 30) / 2, shelfY - 40 - Math.floor(i / 3) * 52 - i * 4, w, h, { chamfer: { radius: 10 }, restitution: 0.25, friction: 0.6, density: 0.0008 + it[1] * 0.00025 });
        var d = document.createElement('div'); d.className = 'thing'; d.style.cssText = 'width:' + w + 'px;height:' + h + 'px;--tb:' + it[2]; d.innerHTML = '<span>' + it[0] + '<small>' + it[1] + ' kg</small></span>';
        el.appendChild(d); M.Composite.add(engine.world, body); things.push({ body: body, el: d, kg: it[1], w: w, h: h });
      });
      mouse = M.Mouse.create(el);
      ['wheel', 'mousewheel', 'DOMMouseScroll'].forEach(function (ev) { el.removeEventListener(ev, mouse.mousewheel); });
      M.Composite.add(engine.world, M.MouseConstraint.create(engine, { mouse: mouse, constraint: { stiffness: 0.2, damping: 0.1 } }));
      M.Events.on(engine, 'collisionStart', function (e) {
        var now = performance.now(); if (now - lastThud < 140) return;
        for (var i = 0; i < e.pairs.length; i++) { var p = e.pairs[i], sp = Math.max(p.bodyA.speed || 0, p.bodyB.speed || 0); if (sp > 5) { lastThud = now; V2.audio.sfx('thud'); break; } }
      });
      update();
    }
    function update() {
      var kg = 0;
      things.forEach(function (t) {
        var p = t.body.position; t.el.style.transform = 'translate(' + (p.x - t.w / 2) + 'px,' + (p.y - t.h / 2) + 'px) rotate(' + t.body.angle + 'rad)';
        if (p.x > bag.x && p.x < bag.x + bag.w && p.y > bag.y) kg += t.kg;
      });
      var over = kg > LIM; meter.classList.toggle('over', over); meter.firstElementChild.style.width = Math.min(100, kg / LIM * 100) + '%';
      var txt = kg === 0 ? 'Maleta vacía: ' + LIM + ' kg libres.' : over ? kg + ' kg. ' + cfg.over : kg + ' kg de ' + LIM + '. Todavía cabe algo.';
      if (say.textContent !== txt) say.textContent = txt;
      if (over && !wasOver) { V2.audio.sfx('bad'); gsap.fromTo(el, { x: -8 }, { x: 0, duration: 0.5, ease: 'elastic.out(1.3,.25)' }); }
      wasOver = over;
    }
    function loop() { if (!live) return; M.Engine.update(engine, 1000 / 60); update(); raf = requestAnimationFrame(loop); }
    window.addEventListener('mouseup', function () { if (mouse) mouse.button = -1; });
    return { start: function () { build(); live = true; cancelAnimationFrame(raf); loop(); }, stop: function () { live = false; cancelAnimationFrame(raf); }, rebuild: function () { build(); } };
  }
  [['m5', 'marrakech'], ['l5', 'londres']].forEach(function (x) {
    var p = null;
    V2.hooks[x[0]] = {
      init: function () { p = Pack($('[data-pack="' + x[1] + '"]')); $('[data-repack="' + x[1] + '"]').onclick = function () { V2.audio.sfx('click'); p.rebuild(); }; },
      enter: function () { if (M) p.start(); },
      leave: function () { p.stop(); }
    };
  });
})();
