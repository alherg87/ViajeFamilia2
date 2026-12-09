/* Globo terráqueo dibujado en canvas 2D: proyección ortográfica, se gira con el dedo, con chinchetas y ruta de vuelo. */
(function () {
  var D = Math.PI / 180;
  var CITY = {
    casa: { lon: -3.7, lat: 40.4, name: 'Casa', col: '#FFD84D' },
    londres: { lon: -0.13, lat: 51.5, name: 'Londres', col: '#fff' },
    marrakech: { lon: -8.0, lat: 31.63, name: 'Marrakech', col: '#FFDCC4' }
  };
  var G = V2.Globe = { lam: -5, phi: 41, zoom: 2.15, route: null, t: 0, rings: [], hits: [], onPick: null, ready: false };
  var cv, cx, W = 0, H = 0, dpr = 1, raf = 0, active = false;

  function proj(lon, lat, R, ox, oy) {
    var l = (lon - G.lam) * D, p = lat * D, p0 = G.phi * D;
    var cp = Math.cos(p), x = cp * Math.sin(l);
    var y = Math.cos(p0) * Math.sin(p) - Math.sin(p0) * cp * Math.cos(l);
    var z = Math.sin(p0) * Math.sin(p) + Math.cos(p0) * cp * Math.cos(l);
    return [ox + R * x, oy - R * y, z];
  }
  function vec(c) { var l = c.lon * D, p = c.lat * D; return [Math.cos(p) * Math.cos(l), Math.cos(p) * Math.sin(l), Math.sin(p)]; }
  function slerp(a, b, t) {
    var d = Math.max(-1, Math.min(1, a[0] * b[0] + a[1] * b[1] + a[2] * b[2])), th = Math.acos(d), s = Math.sin(th) || 1;
    var k1 = Math.sin((1 - t) * th) / s, k2 = Math.sin(t * th) / s;
    var v = [a[0] * k1 + b[0] * k2, a[1] * k1 + b[1] * k2, a[2] * k1 + b[2] * k2];
    return { lon: Math.atan2(v[1], v[0]) / D, lat: Math.asin(Math.max(-1, Math.min(1, v[2]))) / D };
  }

  function draw() {
    if (!cx) return;
    var R = Math.min(W, H) * 0.44 * G.zoom, ox = W / 2, oy = H / 2;
    cx.setTransform(dpr, 0, 0, dpr, 0, 0); cx.clearRect(0, 0, W, H);
    cx.fillStyle = '#FFF6EA'; cx.fillRect(0, 0, W, H);
    // océano con sombra dura
    cx.fillStyle = '#24172E'; cx.beginPath(); cx.arc(ox + 8, oy + 8, R, 0, 7); cx.fill();
    cx.fillStyle = '#A9D4FF'; cx.beginPath(); cx.arc(ox, oy, R, 0, 7); cx.fill();
    cx.save(); cx.beginPath(); cx.arc(ox, oy, R, 0, 7); cx.clip();
    // retícula
    cx.strokeStyle = 'rgba(36,23,46,.16)'; cx.lineWidth = 1;
    var a, b, p, first;
    for (a = -180; a < 180; a += 20) { cx.beginPath(); first = true; for (b = -90; b <= 90; b += 6) { p = proj(a, b, R, ox, oy); if (p[2] > 0) { first ? cx.moveTo(p[0], p[1]) : cx.lineTo(p[0], p[1]); first = false; } else first = true; } cx.stroke(); }
    for (b = -60; b <= 60; b += 20) { cx.beginPath(); first = true; for (a = -180; a <= 180; a += 6) { p = proj(a, b, R, ox, oy); if (p[2] > 0) { first ? cx.moveTo(p[0], p[1]) : cx.lineTo(p[0], p[1]); first = false; } else first = true; } cx.stroke(); }
    // tierra
    cx.fillStyle = '#8EE3C8'; cx.strokeStyle = '#24172E'; cx.lineWidth = 1.4; cx.lineJoin = 'round';
    for (var i = 0; i < G.rings.length; i++) {
      var ring = G.rings[i], vis = false, pts = [];
      for (var j = 0; j < ring.length; j++) { p = proj(ring[j][0], ring[j][1], R, ox, oy); if (p[2] > 0) vis = true; else { var dx = p[0] - ox, dy = p[1] - oy, len = Math.sqrt(dx * dx + dy * dy) || 1; p[0] = ox + dx / len * R * 1.01; p[1] = oy + dy / len * R * 1.01; } pts.push(p); }
      if (!vis) continue;
      cx.beginPath(); cx.moveTo(pts[0][0], pts[0][1]); for (j = 1; j < pts.length; j++) cx.lineTo(pts[j][0], pts[j][1]); cx.closePath(); cx.fill(); cx.stroke();
    }
    // ruta
    if (G.route) {
      var va = vec(CITY[G.route[0]]), vb = vec(CITY[G.route[1]]);
      cx.strokeStyle = '#FF5B3A'; cx.lineWidth = 4; cx.setLineDash([9, 8]); cx.lineCap = 'round'; cx.beginPath();
      var n = 40, last = null;
      for (i = 0; i <= n * G.t; i++) { var q = slerp(va, vb, i / n); p = proj(q.lon, q.lat, R, ox, oy); i ? cx.lineTo(p[0], p[1]) : cx.moveTo(p[0], p[1]); last = p; }
      cx.stroke(); cx.setLineDash([]);
      if (last && G.t > 0 && G.t < 1) {
        var q2 = slerp(va, vb, Math.min(1, G.t + 0.02)), p2 = proj(q2.lon, q2.lat, R, ox, oy), ang = Math.atan2(p2[1] - last[1], p2[0] - last[0]);
        cx.save(); cx.translate(last[0], last[1]); cx.rotate(ang); cx.fillStyle = '#fff'; cx.strokeStyle = '#24172E'; cx.lineWidth = 3; cx.lineJoin = 'round';
        cx.beginPath(); cx.moveTo(22, 0); cx.lineTo(-16, -14); cx.lineTo(-8, 0); cx.lineTo(-16, 14); cx.closePath(); cx.fill(); cx.stroke(); cx.restore();
      }
    }
    cx.restore();
    cx.strokeStyle = '#24172E'; cx.lineWidth = 4; cx.beginPath(); cx.arc(ox, oy, R, 0, 7); cx.stroke();
    // chinchetas
    G.hits = [];
    cx.font = '800 15px "Bricolage Grotesque", Arial, sans-serif'; cx.textBaseline = 'middle';
    Object.keys(CITY).forEach(function (k) {
      var c = CITY[k], p = proj(c.lon, c.lat, R, ox, oy); if (p[2] <= 0.05) return;
      var pulse = (k !== 'casa') ? 1 + 0.12 * Math.sin(performance.now() / 320 + (k === 'londres' ? 1.5 : 0)) : 1;
      cx.fillStyle = '#24172E'; cx.beginPath(); cx.arc(p[0] + 3, p[1] + 3, 10 * pulse, 0, 7); cx.fill();
      cx.fillStyle = k === 'casa' ? '#FFD84D' : '#FF5B3A'; cx.strokeStyle = '#24172E'; cx.lineWidth = 3; cx.beginPath(); cx.arc(p[0], p[1], 10 * pulse, 0, 7); cx.fill(); cx.stroke();
      var w = cx.measureText(c.name).width + 20, lx = p[0] + 16, ly = p[1] - 14 * (k === 'marrakech' ? -1.6 : 1);
      if (lx + w > W - 6) lx = p[0] - 16 - w;
      cx.fillStyle = '#24172E'; rr(lx + 3, ly - 13 + 3, w, 26, 13); cx.fill();
      cx.fillStyle = c.col; rr(lx, ly - 13, w, 26, 13); cx.fill(); cx.stroke();
      cx.fillStyle = '#24172E'; cx.fillText(c.name, lx + 10, ly + 1);
      if (k !== 'casa') G.hits.push({ k: k, x: p[0], y: p[1], lx: lx, ly: ly - 13, w: w });
    });
  }
  function rr(x, y, w, h, r) { cx.beginPath(); cx.moveTo(x + r, y); cx.arcTo(x + w, y, x + w, y + h, r); cx.arcTo(x + w, y + h, x, y + h, r); cx.arcTo(x, y + h, x, y, r); cx.arcTo(x, y, x + w, y, r); cx.closePath(); }
  function loop() { if (!active) return; draw(); raf = requestAnimationFrame(loop); }
  function size() { if (!cv.clientWidth) return; dpr = Math.min(window.devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * dpr; cv.height = H * dpr; }

  G.init = function (canvas) {
    cv = canvas; cx = cv.getContext('2d');
    var down = null, moved = 0;
    cv.addEventListener('pointerdown', function (e) { down = { x: e.clientX, y: e.clientY }; moved = 0; cv.setPointerCapture && cv.setPointerCapture(e.pointerId); });
    cv.addEventListener('pointermove', function (e) {
      if (!down) return; var dx = e.clientX - down.x, dy = e.clientY - down.y; moved += Math.abs(dx) + Math.abs(dy);
      G.lam -= dx * 0.28 / G.zoom; G.phi = Math.max(-75, Math.min(80, G.phi + dy * 0.28 / G.zoom)); down = { x: e.clientX, y: e.clientY };
    });
    cv.addEventListener('pointerup', function (e) {
      if (down && moved < 8 && G.onPick) {
        var r = cv.getBoundingClientRect(), x = e.clientX - r.left, y = e.clientY - r.top;
        for (var i = 0; i < G.hits.length; i++) { var h = G.hits[i]; if (Math.hypot(x - h.x, y - h.y) < 26 || (x > h.lx && x < h.lx + h.w && y > h.ly && y < h.ly + 26)) { G.onPick(h.k); break; } }
      }
      down = null;
    });
    window.addEventListener('resize', function () { if (active) size(); });
    G.rings = V2.WORLD || []; G.ready = true;
  };
  G.start = function () { active = true; size(); cancelAnimationFrame(raf); loop(); };
  G.stop = function () { active = false; cancelAnimationFrame(raf); };
  G.reset = function () { G.route = null; G.t = 0; gsap.to(G, { lam: -5, phi: 41, zoom: 2.15, duration: 0.8, ease: 'power2.out' }); };
  G.fly = function (to, done) {
    var c = CITY[to]; G.route = ['casa', to]; G.t = 0;
    gsap.timeline({ onComplete: done })
      .to(G, { lam: (c.lon + CITY.casa.lon) / 2, phi: (c.lat + CITY.casa.lat) / 2, zoom: 3.1, duration: 0.7, ease: 'power2.inOut' })
      .to(G, { t: 1, duration: 1.5, ease: 'power1.inOut' }, '-=0.1')
      .to(G, { lam: c.lon, phi: c.lat, zoom: 4.2, duration: 0.6, ease: 'power2.in' }, '-=0.35');
  };
})();
