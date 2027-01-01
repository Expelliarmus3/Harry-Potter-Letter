import * as THREE from 'three';

// A procedurally built eagle owl: ~2,000 textured feathers on an articulated skeleton.
const V = (x, y, z) => new THREE.Vector3(x, y, z);
let seed = 11;
const rand = (a = 0, b = 1) => a + ((seed = (seed * 16807) % 2147483647) / 2147483647) * (b - a);

function featherTexture({ base, dark, edge, bars = 0, streak = false }) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 384;
  const g = c.getContext('2d');
  g.beginPath(); g.moveTo(40, 384);
  g.bezierCurveTo(2, 290, -4, 70, 48, 2);
  g.bezierCurveTo(100, 70, 94, 290, 56, 384);
  g.closePath(); g.save(); g.clip();
  const gr = g.createLinearGradient(0, 0, 96, 0);
  gr.addColorStop(0, edge); gr.addColorStop(0.5, base); gr.addColorStop(1, edge);
  g.fillStyle = gr; g.fillRect(0, 0, 96, 384);
  g.fillStyle = dark;
  for (let i = 0; i < bars; i++) {
    const y = 20 + (i * 330) / bars;
    g.globalAlpha = 0.8; g.beginPath(); g.moveTo(0, y + 18); g.quadraticCurveTo(48, y - 10, 96, y + 18);
    g.lineTo(96, y + 40); g.quadraticCurveTo(48, y + 14, 0, y + 40); g.fill();
  }
  if (streak) { g.globalAlpha = 0.85; g.beginPath(); g.moveTo(48, 10); g.quadraticCurveTo(66, 110, 49, 300); g.quadraticCurveTo(30, 110, 48, 10); g.fill(); }
  g.globalAlpha = 0.22; g.lineWidth = 1;
  for (let y = 0; y < 400; y += 5) { g.strokeStyle = y % 10 ? '#1c0f06' : '#f4e2bd'; g.beginPath(); g.moveTo(48, y + 30); g.lineTo(0, y); g.moveTo(48, y + 30); g.lineTo(96, y); g.stroke(); }
  g.globalAlpha = 0.7; g.strokeStyle = '#2a180c'; g.lineWidth = 3; g.beginPath(); g.moveTo(48, 384); g.lineTo(48, 24); g.stroke();
  g.restore();
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
}

function featherGeometry() {
  const geo = new THREE.PlaneGeometry(1, 1, 2, 5); geo.translate(0, 0.5, 0);
  const p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const x = p.getX(i), y = p.getY(i); p.setZ(i, -x * x * 0.22 + y * y * 0.07); }
  geo.computeVertexNormals(); return geo;
}

export function createOwl(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2));
  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x24101f, 20, 78);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 200); camera.position.z = 14;
  scene.add(new THREE.HemisphereLight(0xd9cbe8, 0x4a2c1c, 1.5));
  const key = new THREE.DirectionalLight(0xffe0b0, 1.9); key.position.set(-4, 3, 8); scene.add(key);
  const rim = new THREE.DirectionalLight(0xa9b8ff, 2.2); rim.position.set(5, 6, -5); scene.add(rim);

  const geo = featherGeometry();
  const mat = (o) => new THREE.MeshLambertMaterial({ map: featherTexture(o), alphaTest: 0.45, side: THREE.DoubleSide });
  const M = {
    flight: mat({ base: '#a98455', dark: '#3b2414', edge: '#7d5a34', bars: 6 }),
    covert: mat({ base: '#94683c', dark: '#332012', edge: '#c09a66', bars: 3, streak: true }),
    back: mat({ base: '#73502f', dark: '#2a190d', edge: '#a57d4c', streak: true }),
    breast: mat({ base: '#dcc194', dark: '#4a2d17', edge: '#b48c58', streak: true }),
    face: mat({ base: '#d9c6a2', dark: '#8a6a44', edge: '#a98a60' }),
    ruff: mat({ base: '#4a301a', dark: '#1d1008', edge: '#8b663d', bars: 2 }),
  };

  // Collect feathers per (parent, material) and turn each set into one InstancedMesh.
  const batches = new Map();
  const dummy = new THREE.Matrix4();
  function feather(parent, material, pos, dir, normal, len, wid, shade = 1) {
    const y = dir.clone().normalize();
    const z = normal.clone().addScaledVector(y, -normal.dot(y)).normalize();
    const x = y.clone().cross(z);
    const m = dummy.makeBasis(x, y, z).scale(V(wid, len, len)).setPosition(pos).clone();
    let byMat = batches.get(parent); if (!byMat) batches.set(parent, (byMat = new Map()));
    let list = byMat.get(material); if (!list) byMat.set(material, (list = []));
    list.push([m, shade * rand(0.82, 1.12)]);
  }
  function flush() {
    const col = new THREE.Color();
    for (const [parent, byMat] of batches) for (const [material, list] of byMat) {
      const mesh = new THREE.InstancedMesh(geo, material, list.length);
      list.forEach(([m, s], i) => { mesh.setMatrixAt(i, m); mesh.setColorAt(i, col.setRGB(s, s, s)); });
      mesh.frustumCulled = false; parent.add(mesh);
    }
  }
  const solid = (color) => new THREE.MeshLambertMaterial({ color });
  const ellipsoid = (parent, color, r, pos) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 32, 24), solid(color));
    m.scale.set(...r); m.position.set(...pos); parent.add(m); return m;
  };
  function coat(parent, center, radii, count, pick, len, wid, flow) {
    for (let i = 0; i < count; i++) {
      const u = 1 - (2 * (i + 0.5)) / count, a = i * 2.39996, q = Math.sqrt(1 - u * u);
      const d = V(Math.cos(a) * q, u, Math.sin(a) * q);
      const p = V(d.x * radii[0], d.y * radii[1], d.z * radii[2]).add(center);
      const n = V(d.x / radii[0], d.y / radii[1], d.z / radii[2]).normalize();
      const t = flow.clone().addScaledVector(n, -flow.dot(n)).normalize().addScaledVector(n, 0.16);
      feather(parent, pick(n), p.addScaledVector(n, 0.015), t, n, len * rand(0.85, 1.2), wid * rand(0.85, 1.15));
    }
  }

  const owl = new THREE.Group(); scene.add(owl);
  const body = new THREE.Group(); owl.add(body);

  // Torso
  ellipsoid(body, 0x8a6a45, [0.86, 1.36, 0.76], [0, 0, 0]);
  coat(body, V(0, 0, 0), [0.9, 1.42, 0.8], 900, (n) => (n.z > 0.2 ? M.breast : M.back), 0.52, 0.22, V(0, -1, -0.15));
  coat(body, V(0, 0.72, 0.02), [0.8, 0.62, 0.68], 220, (n) => (n.z > 0.2 ? M.breast : M.back), 0.44, 0.2, V(0, -1, 0));

  // Tail
  for (let i = -5; i <= 5; i++) {
    const a = i * 0.11;
    feather(body, M.flight, V(i * 0.07, -0.95, -0.35 - Math.abs(i) * 0.01), V(Math.sin(a), -Math.cos(a), -0.18), V(0, 0, 1), 1.75 - Math.abs(i) * 0.05, 0.42, 0.85);
  }

  // Head
  const head = new THREE.Group(); head.position.set(0, 1.5, 0.12); owl.add(head);
  ellipsoid(head, 0x80603c, [0.76, 0.66, 0.62], [0, 0, 0]);
  coat(head, V(0, 0, 0), [0.8, 0.7, 0.66], 380, () => M.back, 0.3, 0.14, V(0, -0.5, -1));
  for (const s of [-1, 1]) {
    const cx = s * 0.31, cy = 0.02;
    [[0.42, 30, 0.22, M.ruff, 0.66], [0.34, 34, 0.24, M.face, 0.69], [0.22, 28, 0.22, M.face, 0.72], [0.12, 22, 0.18, M.face, 0.74]].forEach(([r, n, len, m, z], k) => {
      for (let i = 0; i < n; i++) {
        const a = (i / n) * Math.PI * 2 + k * 0.1 + rand(-0.06, 0.06), d = V(Math.cos(a), Math.sin(a), 0);
        const base = V(cx + d.x * r * 0.55, cy + d.y * r * 0.55, z - (r > 0.4 ? 0.06 : 0));
        feather(head, m, base, V(d.x, d.y, -0.12), V(d.x * 0.25, d.y * 0.25, 1), len * (r > 0.4 ? 1.15 : 1), 0.09);
      }
    });
    // eye: amber iris, black pupil, dark lid ring and a catch-light
    ellipsoid(head, 0x140a05, [0.185, 0.185, 0.09], [cx, cy, 0.73]);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(0.152, 28, 20), new THREE.MeshPhongMaterial({ color: 0xe8860f, emissive: 0x6a2f00, shininess: 90 }));
    iris.scale.z = 0.55; iris.position.set(cx, cy, 0.77); head.add(iris);
    const pupil = new THREE.Mesh(new THREE.CircleGeometry(0.082, 28), new THREE.MeshBasicMaterial({ color: 0x060302 }));
    pupil.position.set(cx, cy, 0.858); head.add(pupil);
    const glint = new THREE.Mesh(new THREE.CircleGeometry(0.022, 12), new THREE.MeshBasicMaterial({ color: 0xfff6e0 }));
    glint.position.set(cx - 0.035, cy + 0.035, 0.862); head.add(glint);
    // brow and ear tuft
    for (let i = 0; i < 14; i++) {
      const k = i / 13;
      feather(head, i % 3 ? M.ruff : M.back, V(s * (0.07 + k * 0.4), 0.16 + k * 0.2, 0.8 - k * 0.14), V(s * (0.6 + k * 0.2), 0.62 + k * 0.25, -0.12), V(0, 0, 1), 0.24 + k * 0.28, 0.09);
    }
    for (let i = 0; i < 9; i++)
      feather(head, M.ruff, V(s * (0.4 + rand(-0.06, 0.06)), 0.46, 0.4 - i * 0.025), V(s * rand(0.35, 0.75), 1, rand(-0.25, 0.1)), V(0, 0, 1), rand(0.38, 0.7), 0.13);
  }
  for (let i = -3; i <= 3; i++) feather(head, M.face, V(i * 0.035, 0.22, 0.74), V(i * 0.1, -1, 0.22), V(0, 0, 1), 0.3, 0.09, 0.9);
  const beak = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 16), new THREE.MeshPhongMaterial({ color: 0x3a332c, shininess: 70 }));
  beak.position.set(0, -0.2, 0.84); beak.rotation.x = Math.PI - 0.34; beak.scale.z = 0.8; head.add(beak);

  // Wings: shoulder -> elbow -> wrist
  const wings = [-1, 1].map((s) => {
    const root = new THREE.Group(); root.position.set(s * 0.66, 0.55, -0.1); root.scale.x = s; owl.add(root);
    const upper = new THREE.Group(); root.add(upper);
    const fore = new THREE.Group(); fore.position.x = 1.05; upper.add(fore);
    const hand = new THREE.Group(); hand.position.x = 1.25; fore.add(hand);
    const front = V(0, 0, 1);
    const bone = (parent, len, r) => {
      const m = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.75, r, len, 10), solid(0x6b4a2b));
      m.rotation.z = -Math.PI / 2; m.position.set(len / 2, 0.02, -0.02); parent.add(m);
    };
    bone(upper, 1.1, 0.17); bone(fore, 1.3, 0.13); bone(hand, 0.7, 0.08);
    const row = (parent, x0, x1, n, m, y, z, len, wid, slant, shade) => {
      for (let i = 0; i < n; i++) {
        const x = x0 + ((x1 - x0) * (i + 0.5)) / n;
        feather(parent, m, V(x, y + rand(-0.02, 0.02), z + (i % 2) * 0.006), V(slant + rand(-0.04, 0.04), -1, 0), front, len * rand(0.93, 1.07), wid, shade);
      }
    };
    for (const [g, L, sl] of [[upper, 1.1, 0.02], [fore, 1.3, 0.14]]) {
      row(g, -0.1, L, 9, M.flight, 0, -0.06, 1.75, 0.36, sl, 1);
      row(g, -0.1, L, 11, M.covert, 0.08, 0, 1.0, 0.3, sl, 1);
      row(g, -0.1, L, 14, M.covert, 0.14, 0.06, 0.62, 0.23, sl, 0.92);
      row(g, -0.1, L, 18, M.back, 0.2, 0.11, 0.38, 0.17, sl + 0.25, 0.95);
    }
    for (let i = 0; i < 12; i++) {
      const k = i / 11, a = -1.32 + k * 1.38; // fan from trailing edge round to the wing tip
      feather(hand, M.flight, V(k * 0.72, 0.02 - k * 0.02, -0.07 + i * 0.004), V(Math.cos(a), Math.sin(a), 0), front, 1.75 + Math.sin(k * 2.5) * 0.45, 0.33 - k * 0.08);
    }
    for (let i = 0; i < 11; i++) {
      const k = i / 10, a = -1.28 + k * 1.2;
      feather(hand, M.covert, V(k * 0.68, 0.06, 0.02 + i * 0.003), V(Math.cos(a), Math.sin(a), 0), front, 0.95 - k * 0.15, 0.26);
    }
    row(hand, -0.05, 0.75, 12, M.back, 0.16, 0.09, 0.42, 0.17, 0.8, 0.95);
    return { s, root, upper, fore, hand };
  });

  // Feathered legs, toes and talons
  const talons = new THREE.Object3D(); talons.position.set(0, -2.02, 0.55); owl.add(talons);
  const toeMat = solid(0x8d7653), claw = new THREE.MeshPhongMaterial({ color: 0x17110c, shininess: 80 });
  for (const s of [-1, 1]) {
    const leg = new THREE.Group(); leg.position.set(s * 0.36, -1.05, 0.38); owl.add(leg);
    ellipsoid(leg, 0xa98a60, [0.19, 0.44, 0.19], [0, -0.32, 0.06]);
    coat(leg, V(0, -0.32, 0.06), [0.21, 0.46, 0.21], 80, () => M.breast, 0.24, 0.1, V(0, -1, 0));
    for (const t of [-1, 0, 1]) {
      const curve = new THREE.CatmullRomCurve3([V(t * 0.04, -0.68, 0.1), V(t * 0.15, -0.8, 0.3), V(t * 0.19, -0.96, 0.33)]);
      leg.add(new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.055, 8), toeMat));
      const nail = new THREE.CatmullRomCurve3([V(t * 0.19, -0.95, 0.33), V(t * 0.2, -1.08, 0.29), V(t * 0.19, -1.12, 0.17)]);
      for (let i = 0; i < 6; i++) {
        const a = nail.getPoint(i / 6), z = nail.getPoint((i + 1) / 6), d = z.clone().sub(a);
        const seg = new THREE.Mesh(new THREE.CylinderGeometry(0.038 * (1 - (i + 1) / 6.5), 0.038 * (1 - i / 6.5), d.length() * 1.25, 8), claw);
        seg.position.copy(a).add(z).multiplyScalar(0.5); seg.quaternion.setFromUnitVectors(V(0, 1, 0), d.normalize()); leg.add(seg);
      }
    }
  }
  flush();

  let W = 0, H = 0;
  const view = { w: 1, h: 1, scale: 1 };
  function resize() {
    W = innerWidth; H = innerHeight;
    renderer.setSize(W, H, false); camera.aspect = W / H; camera.updateProjectionMatrix();
    view.h = 2 * 14 * Math.tan(THREE.MathUtils.degToRad(20)); view.w = view.h * camera.aspect;
    view.scale = Math.min(view.w * 0.94, view.h * 0.76) / 8.8;
  }
  resize();

  let phase = 0, lastBeat = 0;
  const v = new THREE.Vector3();
  return {
    view, resize,
    // pose: {x,y,z, hover 0..1, bank, yaw}
    frame(pose, dt, time, onBeat) {
      const h = pose.hover;
      phase += dt * Math.PI * 2 * (2.1 + h * 0.6);
      const beat = Math.floor(phase / (Math.PI * 2));
      if (beat !== lastBeat) { lastBeat = beat; if (pose.z > -18) onBeat?.(1 + pose.z / 20); }
      // downstroke is faster than the recovery
      const p = phase + Math.sin(phase) * 0.3;
      const amp = 0.62 + h * 0.08;
      for (const w of wings) {
        w.upper.rotation.z = 0.14 + Math.sin(p) * amp;
        w.upper.rotation.x = -0.62 + h * 0.42 + Math.cos(p) * 0.2;
        w.upper.rotation.y = -h * 0.08 + Math.cos(p) * 0.1;
        w.fore.rotation.z = 0.02 + Math.sin(p - 0.75) * 0.34;
        w.hand.rotation.z = -0.04 + Math.sin(p - 1.45) * 0.4;
        w.hand.rotation.y = Math.max(0, Math.cos(p - 0.6)) * 0.35; // folds a little on the upstroke
      }
      const bob = -Math.sin(p) * 0.16;
      owl.scale.setScalar(view.scale);
      owl.position.set(pose.x, pose.y + bob * view.scale, pose.z);
      owl.rotation.set(Math.sin(time * 1.7) * 0.03, pose.yaw, pose.bank);
      body.rotation.x = 0.3 - h * 0.25;
      // owls keep their heads remarkably level
      head.position.y = 1.5 - bob * 0.65;
      head.rotation.set(0, -pose.yaw * 0.75, -pose.bank * 0.8 + Math.sin(time * 0.9) * 0.04 * h);
      renderer.render(scene, camera);
    },
    talonScreen() {
      owl.updateMatrixWorld(); talons.getWorldPosition(v).project(camera);
      return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
    },
    spanPx: () => (8.8 * view.scale / view.h) * H,
    clear() { renderer.clear(); },
    destroy() { renderer.dispose(); },
  };
}
