// WebAudio supplies the short scene effects; the music control uses the
// uploaded Hedwig's Theme recording.
let ctx, master, noiseBuf, on = false;
const music = new Audio(encodeURI(`${import.meta.env.BASE_URL}assets/vidssave.com Hedwig's Theme 128KBPS.mp3`));
music.loop = true;
music.preload = 'auto';

function init() {
  if (ctx) return;
  ctx = new (window.AudioContext || window.webkitAudioContext)();
  master = ctx.createGain(); master.gain.value = 0; master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
}
function env(peak, attack, decay, at = 0) {
  const g = ctx.createGain(), t = ctx.currentTime + at;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + attack);
  g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
  g.connect(master);
  return g;
}
function noise(type, freq, q, peak, attack, decay, at = 0, sweep) {
  const src = ctx.createBufferSource(); src.buffer = noiseBuf; src.loop = true;
  const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
  const t = ctx.currentTime + at;
  f.frequency.setValueAtTime(freq, t);
  if (sweep) f.frequency.exponentialRampToValueAtTime(sweep, t + attack + decay);
  src.connect(f); f.connect(env(peak, attack, decay, at));
  src.start(t, Math.random()); src.stop(t + attack + decay + 0.1);
}
function tone(freq, peak, attack, decay, at = 0, end, type = 'sine') {
  const o = ctx.createOscillator(), t = ctx.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (end) o.frequency.exponentialRampToValueAtTime(end, t + attack + decay);
  o.connect(env(peak, attack, decay, at)); o.start(t); o.stop(t + attack + decay + 0.1);
}
const fx = {
  hoot() { [[0, 0.28], [0.45, 0.16], [0.66, 0.6]].forEach(([at, d]) => { tone(392, 0.16, 0.07, d, at, 350); tone(784, 0.012, 0.07, d, at, 700); }); },
  wing(v = 1) { noise('lowpass', 600, 0.7, 0.22 * v, 0.07, 0.16, 0, 160); },
  thud() { tone(120, 0.35, 0.01, 0.22, 0, 45); noise('lowpass', 900, 0.5, 0.18, 0.01, 0.2); },
  crack() { noise('highpass', 2200, 1, 0.6, 0.004, 0.09); noise('bandpass', 900, 2, 0.5, 0.004, 0.14, 0.05); tone(180, 0.2, 0.005, 0.15, 0, 60); },
  rustle() { for (let i = 0; i < 6; i++) noise('bandpass', 2400 + Math.random() * 2600, 0.9, 0.09, 0.05, 0.14, i * 0.12); },
  chime() { [659, 880, 988, 1319, 1760].forEach((f, i) => tone(f, 0.06, 0.02, 1.6, i * 0.11)); },
};
export function play(name, arg) { if (on && ctx) fx[name](arg); }
export function setSound(next) {
  if (!next) {
    on = false;
    music.pause();
    if (master && ctx) master.gain.linearRampToValueAtTime(0, ctx.currentTime + 0.25);
    return;
  }
  init();
  on = true;
  ctx.resume();
  master.gain.linearRampToValueAtTime(0.9, ctx.currentTime + 0.25);
  music.currentTime = 0;
  music.play().catch(() => {});
}
