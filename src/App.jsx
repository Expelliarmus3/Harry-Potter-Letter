import { useLayoutEffect, useMemo, useRef, useState } from 'react';
import gsap from 'gsap';
import * as THREE from 'three';
import Envelope from './components/Envelope.jsx';
import Letter, { LAYOUTS } from './components/Letter.jsx';
import { Castle, Feather } from './components/Art.jsx';
import { parchment } from './lib/textures.js';
import { createSky } from './scene/sky.js';
import { createOwl } from './scene/owl.js';
import { play, setSound } from './lib/sound.js';

const RECIPIENT = 'Yazdan Irfan';
const pickLayout = () => (innerHeight < 560 && innerWidth > innerHeight ? 'short' : innerWidth < 640 ? 'narrow' : 'wide');
const letterScale = (layout) => {
  const { w, h } = LAYOUTS[layout];
  return Math.min(1.05, (innerWidth * 0.94) / w, (innerHeight - 84) / h);
};

export default function App() {
  const [stage, setStage] = useState('flight'); // flight | landed | opening | reading
  const [envelopeFlipped, setEnvelopeFlipped] = useState(false);
  const [sound, setSoundState] = useState(false);
  const [layout, setLayout] = useState(pickLayout);
  const name = RECIPIENT;
  const paper = useMemo(() => parchment(), []);
  const letterPaper = useMemo(() => parchment(700, 950, 23, true), []);

  const root = useRef(), back = useRef(), front = useRef(), owlCanvas = useRef();
  const envRef = useRef(), letterRef = useRef(), featherRef = useRef();
  const api = useRef({});

  useLayoutEffect(() => {
    const sky = createSky(back.current, front.current);
    let owl = null;
    try { owl = createOwl(owlCanvas.current); } catch { /* no WebGL: the letter still arrives */ }
    const envPos = envRef.current;
    const env = envPos.querySelector('.env');
    const q = gsap.utils.selector(root);
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const pose = { x: 0, y: 0, z: -55, hover: 0, bank: 0, yaw: 0 };
    let intro, opening, carried = false, flying = false, tl = 0;

    const restY = () => (innerHeight < 560 ? -14 : -18);

    function tick(time, ms) {
      if (!flying || !owl) return;
      owl.frame(pose, Math.min(ms / 1000, 0.05), time, (v) => play('wing', Math.max(0.15, v)));
      if (carried) {
        const t = owl.talonScreen();
        const s = (owl.spanPx() * 0.3) / envPos.offsetWidth * (14 / (14 - pose.z));
        const swing = Math.sin(time * 2.3) * 4;
        const drop = (envPos.offsetHeight * s) / 2 - 6 * s;
        gsap.set(envPos, { x: t.x - innerWidth / 2 - Math.sin(swing * Math.PI / 180) * drop, y: t.y - innerHeight / 2 + drop, scale: s, rotation: swing });
      }
    }
    gsap.ticker.add(tick);

    const path = (points, prog) => {
      const p = new THREE.CatmullRomCurve3(points).getPoint(prog.t);
      pose.x = p.x; pose.y = p.y; pose.z = p.z;
    };

    function landed() {
      flying = false; carried = false; owl?.clear();
      setStage('landed');
    }

    function arrive() {
      intro?.kill(); opening?.kill();
      reset();
      setStage('flight');
      if (!owl || calm) {
        gsap.set(envPos, { x: 0, y: restY(), scale: 1, rotation: 0, autoAlpha: 0 });
        intro = gsap.timeline().to(envPos, { autoAlpha: 1, duration: 1.2 }).add(landed);
        return;
      }
      const { w, h } = owl.view;
      const hy = h * 0.11;
      const inbound = [new THREE.Vector3(w * 0.9, h * 1.1, -55), new THREE.Vector3(-w * 0.55, h * 0.55, -28), new THREE.Vector3(-w * 0.12, h * 0.05, -9), new THREE.Vector3(0, hy, 0)];
      const outbound = [new THREE.Vector3(0, hy, 0), new THREE.Vector3(w * 0.22, h * 0.42, -2), new THREE.Vector3(-w * 0.2, h * 0.75, -20), new THREE.Vector3(-w * 1.1, h * 1.3, -60)];
      const a = { t: 0 }, b = { t: 0 }, fall = { t: 0 }, drift = { t: 0 }, from = {};
      const dropFrame = () => {
        const t = fall.t, k = Math.min(1, t / 0.8), g = k * k * (2.2 - 1.2 * k), ease = k * k * (3 - 2 * k);
        const swing = Math.sin(k * Math.PI * 3) * (1 - k);
        const bounce = t > 0.8 ? Math.sin(((t - 0.8) / 0.2) * Math.PI) * -10 : 0;
        gsap.set(envPos, { x: from.x * (1 - ease) + swing * 55, y: from.y + (restY() - from.y) * g + bounce, scale: from.s + (1 - from.s) * ease, rotation: from.r * (1 - ease) + swing * 14 });
      };
      const featherFrame = () => {
        const t = drift.t, sway = Math.sin(t * Math.PI * 5);
        gsap.set(featherRef.current, { autoAlpha: Math.min(1, t * 8), x: innerWidth * (0.07 + t * 0.04) + sway * 40 * (1 - t * 0.5), y: -60 + t * (innerHeight * 0.82 + 60), rotation: 30 + sway * 45 });
      };
      Object.assign(pose, { x: inbound[0].x, y: inbound[0].y, z: -55, hover: 0, bank: 0, yaw: 0 });
      intro = gsap.timeline({ delay: 0.3 })
        .add(() => { flying = true; carried = true; gsap.set(envPos, { autoAlpha: 1 }); tick(0, 0); play('hoot'); })
        .to(a, { t: 1, duration: 6, ease: 'sine.inOut', onUpdate: () => path(inbound, a) }, '>')
        .to(pose, { bank: 0.22, yaw: 0.35, duration: 2, ease: 'sine.inOut' }, '<')
        .to(pose, { bank: -0.16, yaw: -0.2, duration: 2, ease: 'sine.inOut' }, '<2')
        .to(pose, { bank: 0, yaw: 0, hover: 1, duration: 2, ease: 'sine.inOut' }, '<2')
        .to({}, { duration: 0.9 })
        .add(() => {
          carried = false; play('rustle'); sky.burst(innerWidth / 2, owl.talonScreen().y, 24, 90);
          Object.assign(from, { x: gsap.getProperty(envPos, 'x'), y: gsap.getProperty(envPos, 'y'), s: gsap.getProperty(envPos, 'scaleX'), r: gsap.getProperty(envPos, 'rotation') });
        })
        // the fall: gravity on y, a damped pendulum on x and rotation, then a soft bounce
        .to(fall, { t: 1, duration: 2.4, ease: 'none', onUpdate: dropFrame }, 'drop')
        .to(b, { t: 1, duration: 3.6, ease: 'power1.in', onUpdate: () => path(outbound, b) }, 'drop+=0.5')
        .to(pose, { hover: 0, yaw: -0.55, bank: 0.3, duration: 1.6, ease: 'sine.inOut' }, 'drop+=0.5')
        .add(() => play('thud'), 'drop+=1.9')
        .add(() => sky.rise(env.getBoundingClientRect(), 40), 'drop+=1.9')
        .add(() => play('hoot'), 'drop+=3.2')
        .add(landed, 'drop+=4.1')
        .to(drift, { t: 1, duration: 8, ease: 'none', onUpdate: featherFrame }, 'drop+=2.6');
    }

    function reset() {
      setEnvelopeFlipped(false);
      gsap.killTweensOf([envPos, featherRef.current, q('.env-body'), q('.env-flap'), q('.env-sheet'), q('.shard'), q('.letter'), q('.panel')]);
      gsap.set(q('.shard'), { clearProps: 'transform,opacity' });
      gsap.set(q('.env-body, .env-flap, .seal, .seal-glow, .crack, .crack path'), { clearProps: 'all' });
      gsap.set(q('.env-sheet'), { clearProps: 'transform,opacity,visibility,zIndex' });
      gsap.set(q('.panel'), { clearProps: 'transform' });
      gsap.set(q('.shade'), { clearProps: 'opacity' });
      gsap.set(letterRef.current, { autoAlpha: 0 });
      gsap.set(featherRef.current, { autoAlpha: 0 });
      gsap.set(envPos, { autoAlpha: 0, x: 0, scale: 1, rotation: 0 });
    }

    function open() {
      setEnvelopeFlipped(false);
      intro?.progress(1);
      setStage('opening');
      const letter = q('.letter')[0], seal = q('.seal')[0], sheet = q('.env-sheet')[0];
      const lay = pickLayout(), S = letterScale(lay);
      gsap.set(q('.folds'), { autoAlpha: 1 }); gsap.set(q('.flat'), { autoAlpha: 0 });
      gsap.set(q('.env-sheet'), { zIndex: 2 });
      gsap.set(q('.p0'), { rotateX: -180 }); gsap.set(q('.p2'), { rotateX: 180 });
      opening = gsap.timeline()
        // 1. the wax cracks
        .to(q('.seal-glow'), { opacity: 1, scale: 1.5, duration: 0.55, ease: 'power2.in' })
        .to(seal, { keyframes: { x: [0, -2, 3, -3, 2, 0] }, duration: 0.45 }, '<0.15')
        .to(q('.crack path'), { strokeDashoffset: 0, duration: 0.35, ease: 'power2.in' }, '<0.1')
        .add(() => { const r = seal.getBoundingClientRect(); play('crack'); sky.burst(r.left + r.width / 2, r.top + r.height / 2, 70, 240); })
        // 2. fragments fall away
        .to(q('.crack, .seal-glow'), { opacity: 0, duration: 0.25 })
        .to(q('.shard'), {
          x: (i) => [-46, -58, 14, 62, 34][i], y: (i) => [-26, 70, 96, 40, -40][i],
          rotation: (i) => [-50, -85, 30, 75, 45][i], duration: 1.1, ease: 'power2.in', stagger: 0.03,
        }, '<')
        .to(q('.shard'), { opacity: 0, duration: 0.4 }, '<0.75')
        // 3. the flap lifts
        .add(() => play('rustle'))
        .to(q('.env-flap'), { rotateX: 178, duration: 1.5, ease: 'power2.inOut' })
        .to(envPos, { y: () => restY() + envPos.offsetHeight * 0.3, scale: 0.86, duration: 1.5, ease: 'sine.inOut' }, '<')
        .to(featherRef.current, { autoAlpha: 0, duration: 0.8 }, '<')
        .set(q('.env-flap'), { zIndex: 0 }, '<0.72')
        .set(q('.env-sheet'), { zIndex: 8 }, '<0.72')
        // 4. the parchment rises out of the pocket
        .add(() => { play('chime'); sky.rise(env.getBoundingClientRect(), 60); })
        .to(sheet, { y: () => -sheet.offsetHeight * 1.02 - envPos.offsetWidth * 0.01, duration: 1.6, ease: 'power2.inOut' }, '<0.1')
        .add(() => {
          // hand over from the sheet in the envelope to the full letter, pixel for pixel
          const r = sheet.getBoundingClientRect();
          gsap.set(letter, { x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight / 2, scale: r.width / LAYOUTS[lay].w });
          gsap.set(letterRef.current, { autoAlpha: 1 }); gsap.set(sheet, { autoAlpha: 0 });
        })
        .to(letter, { x: 0, y: -22, scale: S, duration: 1.3, ease: 'power3.inOut' }, 'out')
        .to(envPos, { y: () => innerHeight * 0.85, autoAlpha: 0, duration: 1.2, ease: 'power2.in' }, 'out')
        // 5. unfold
        .add(() => play('rustle'))
        .to(q('.p0'), { rotateX: 0, duration: 1.1, ease: 'power2.inOut' })
        .to(q('.p2'), { rotateX: 0, duration: 1.1, ease: 'power2.inOut' }, '-=0.5')
        .fromTo(q('.p0 .shade, .p2 .shade'), { opacity: 0.55 }, { opacity: 0, duration: 1.3 }, '<-0.6')
        // 6. settle
        .set(q('.flat'), { autoAlpha: 1 })
        .to(q('.folds'), { autoAlpha: 0, duration: 0.35 })
        .add(() => { play('chime'); sky.rise(letter.getBoundingClientRect(), 90); setStage('reading'); });
      if (calm) opening.progress(1);
    }

    function onResize() {
      owl?.resize();
      const lay = pickLayout(); setLayout(lay);
      requestAnimationFrame(() => {
        if (api.current.stage === 'reading') gsap.set(q('.letter'), { x: 0, y: -22, scale: letterScale(lay) });
        if (api.current.stage === 'landed') gsap.set(envPos, { y: restY() });
        if (api.current.stage === 'opening') opening?.progress(1);
      });
    }
    function onMove(e) {
      if (api.current.stage !== 'landed' || e.pointerType === 'touch' || envPos.querySelector('.env').classList.contains('flipped')) return;
      gsap.to(envPos.querySelector('.env'), { rotateY: (e.clientX / innerWidth - 0.5) * 16, rotateX: -(e.clientY / innerHeight - 0.5) * 12, duration: 0.8, overwrite: 'auto' });
    }
    addEventListener('resize', onResize);
    addEventListener('pointermove', onMove);
    Object.assign(api.current, { open, arrive, skip: () => intro?.progress(1) });
    arrive();
    return () => {
      intro?.kill(); opening?.kill(); gsap.ticker.remove(tick); sky.destroy(); owl?.destroy();
      removeEventListener('resize', onResize); removeEventListener('pointermove', onMove);
    };
  }, []);

  api.current.stage = stage;
  const toggleSound = () => { setSound(!sound); setSoundState(!sound); };
  const open = () => { if (api.current.stage === 'landed') { api.current.stage = 'opening'; api.current.open(); } };
  const flipEnvelope = () => {
    if (api.current.stage === 'landed') setEnvelopeFlipped((flipped) => !flipped);
  };

  return (
    <main ref={root} className={`stage-${stage}`} style={{ '--paper': `url(${paper})`, '--letter-paper': `url(${letterPaper})` }}>
      <div className="sky"><div className="moon" /></div>
      <canvas ref={back} className="fx back" />
      <Castle />
      <Envelope ref={envRef} name={name} paper={paper} ready={stage === 'landed'} flipped={envelopeFlipped} onOpen={open} onFlip={flipEnvelope} sheet={LAYOUTS[layout]} />
      <canvas ref={owlCanvas} className="fx owl" aria-label="A messenger owl delivering a letter" />
      <Letter ref={letterRef} name={name} layout={layout} />
      <div ref={featherRef} className="feather"><Feather /></div>
      <canvas ref={front} className="fx front" />
      <div className="vignette" />

      <button className="chip sound" onClick={toggleSound} aria-pressed={sound}>{sound ? '♪ Music on' : '♪ Tap for music'}</button>
      <div className="dock">
        {stage === 'flight' && <button className="chip" onClick={() => api.current.skip()}>Skip the flight</button>}
        {stage === 'landed' && (
          <>
            <p className="hint">Click the envelope to view the address, or break the seal to open.</p>
          </>
        )}
        {stage === 'reading' && <button className="chip" onClick={() => api.current.arrive()}>Send the owl again</button>}
      </div>
    </main>
  );
}
