// Procedural parchment, so no external image assets are needed.
export function parchment(w = 700, h = 900, seed = 7, aged = false) {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  g.fillStyle = aged ? '#d7bb85' : '#ead9b2'; g.fillRect(0, 0, w, h);
  const blot = (x, y, rad, col) => {
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, col); gr.addColorStop(1, col.replace(/[\d.]+\)$/, '0)'));
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  };
  for (let i = 0; i < 70; i++) blot(r() * w, r() * h, 40 + r() * 160, r() > 0.45 ? (aged ? 'rgba(244,226,182,0.22)' : 'rgba(250,240,212,0.35)') : 'rgba(170,128,70,0.13)');
  for (let i = 0; i < 260; i++) blot(r() * w, r() * h, 1 + r() * 3.5, 'rgba(120,80,40,0.28)');
  if (aged) {
    for (let i = 0; i < 46; i++) blot(r() * w, r() * h, 30 + r() * 120, 'rgba(140,92,40,0.17)');
    for (let i = 0; i < 40; i++) blot(r() > 0.5 ? r() * w : (r() > 0.5 ? 0 : w), r() > 0.5 ? (r() > 0.5 ? 0 : h) : r() * h, 50 + r() * 110, 'rgba(110,66,25,0.2)');
  }
  g.lineWidth = 0.6;
  for (let i = 0; i < 2600; i++) {
    const x = r() * w, y = r() * h, a = r() * 6.28, l = 3 + r() * 9;
    g.strokeStyle = r() > 0.5 ? 'rgba(110,80,45,0.16)' : 'rgba(255,248,225,0.4)';
    g.beginPath(); g.moveTo(x, y);
    g.quadraticCurveTo(x + Math.cos(a + 0.6) * l * 0.6, y + Math.sin(a + 0.6) * l * 0.6, x + Math.cos(a) * l, y + Math.sin(a) * l);
    g.stroke();
  }
  const img = g.getImageData(0, 0, w, h);
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (r() - 0.5) * 14;
    img.data[i] += n; img.data[i + 1] += n; img.data[i + 2] += n;
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/jpeg', 0.86);
}
