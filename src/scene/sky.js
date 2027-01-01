// Stars, mist, dust (back canvas) and sparks (front canvas).
export function createSky(back, front) {
  const b = back.getContext('2d'), f = front.getContext('2d');
  let w, h, stars, dust, mist, raf, sparks = [];
  const rnd = (a, z) => a + Math.random() * (z - a);
  const sprite = (size, rgb) => {
    const c = document.createElement('canvas'); c.width = c.height = size;
    const g = c.getContext('2d'), gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    gr.addColorStop(0, `rgba(${rgb},1)`); gr.addColorStop(1, `rgba(${rgb},0)`);
    g.fillStyle = gr; g.fillRect(0, 0, size, size); return c;
  };
  const gold = sprite(32, '233,196,116'), fog = sprite(256, '150,112,150');
  function resize() {
    const d = Math.min(devicePixelRatio || 1, 2);
    w = innerWidth; h = innerHeight;
    for (const c of [back, front]) { c.width = w * d; c.height = h * d; c.getContext('2d').setTransform(d, 0, 0, d, 0, 0); }
    const n = Math.min(320, (w * h) / 4200);
    stars = Array.from({ length: n }, () => ({ x: rnd(0, w), y: rnd(0, h * 0.82), r: Math.random() ** 3 * 1.4 + 0.3, p: rnd(0, 6.3), s: rnd(0.4, 1.6) }));
    dust = Array.from({ length: Math.min(90, w / 12) }, () => ({ x: rnd(0, w), y: rnd(0, h), r: rnd(1, 4), vx: rnd(-4, 6), vy: rnd(-9, -2), p: rnd(0, 6.3) }));
    mist = Array.from({ length: 12 }, (_, i) => ({ x: rnd(0, w), y: h * rnd(0.6, 1.02), s: rnd(280, 620), v: rnd(4, 14) * (i % 2 ? 1 : -1), a: rnd(0.07, 0.16) }));
  }
  let last = performance.now();
  function tick(now) {
    const dt = Math.min(0.05, (now - last) / 1000), t = now / 1000; last = now;
    b.clearRect(0, 0, w, h);
    b.fillStyle = '#f3e7cc';
    for (const s of stars) { b.globalAlpha = 0.25 + 0.55 * Math.abs(Math.sin(t * s.s + s.p)); b.beginPath(); b.arc(s.x, s.y, s.r, 0, 6.3); b.fill(); }
    for (const m of mist) {
      m.x += m.v * dt; if (m.x > w + m.s) m.x = -m.s; if (m.x < -m.s) m.x = w + m.s;
      b.globalAlpha = m.a; b.drawImage(fog, m.x - m.s / 2, m.y - m.s / 4, m.s, m.s / 2);
    }
    for (const p of dust) {
      p.x += (p.vx + Math.sin(t + p.p) * 5) * dt; p.y += p.vy * dt;
      if (p.y < -8) { p.y = h + 8; p.x = rnd(0, w); }
      b.globalAlpha = 0.2 + 0.4 * Math.abs(Math.sin(t * 0.8 + p.p));
      b.drawImage(gold, p.x - p.r, p.y - p.r, p.r * 2, p.r * 2);
    }
    b.globalAlpha = 1;
    f.clearRect(0, 0, w, h);
    sparks = sparks.filter((p) => (p.life -= dt) > 0);
    f.globalCompositeOperation = 'lighter';
    for (const p of sparks) {
      p.vx *= 0.97; p.vy = p.vy * 0.97 + p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt;
      const a = Math.min(1, p.life) * (0.6 + 0.4 * Math.sin(t * 20 + p.p)), r = p.r;
      f.globalAlpha = Math.max(0, a); f.drawImage(gold, p.x - r * 2, p.y - r * 2, r * 4, r * 4);
    }
    f.globalCompositeOperation = 'source-over'; f.globalAlpha = 1;
    raf = requestAnimationFrame(tick);
  }
  resize(); addEventListener('resize', resize); raf = requestAnimationFrame(tick);
  return {
    burst(x, y, n = 60, speed = 260) {
      for (let i = 0; i < n; i++) { const a = rnd(0, 6.3), v = rnd(30, speed); sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: 60, r: rnd(1, 3.5), life: rnd(0.6, 1.8), p: rnd(0, 6) }); }
    },
    rise(rect, n = 50) {
      for (let i = 0; i < n; i++) sparks.push({ x: rnd(rect.left, rect.right), y: rnd(rect.top, rect.bottom), vx: rnd(-20, 20), vy: rnd(-70, -10), g: -8, r: rnd(0.8, 2.8), life: rnd(1, 2.8), p: rnd(0, 6) });
    },
    destroy() { cancelAnimationFrame(raf); removeEventListener('resize', resize); },
  };
}
