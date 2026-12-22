// The dam, its gate, the reservoir, the probe and the load test. Units are meters. Sill of the gate is y = 0, upstream is +z.
import * as THREE from 'three';
import { wAt, zOf, mulberry, AX } from './model.js';
const clamp = (x, a, b) => Math.max(a, Math.min(b, x)), lerp = (a, b, t) => a + (b - a) * t, ease = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
const small = () => innerWidth < 820, calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const T = 3, HALF = 26, POOL = 9; // dam thickness, half width, length of the reservoir slice

export function makeScene(canvas) {
  const R = new THREE.WebGLRenderer({ canvas, antialias: true }); R.setPixelRatio(Math.min(devicePixelRatio, small() ? 1.5 : 2)); R.shadowMap.enabled = true; R.shadowMap.type = THREE.PCFSoftShadowMap; R.toneMapping = THREE.ACESFilmicToneMapping; R.toneMappingExposure = 1.05;
  const S = new THREE.Scene(); S.background = new THREE.Color('#bfe0ea'); S.fog = new THREE.Fog('#bfe0ea', 70, 190);
  const cam = new THREE.PerspectiveCamera(38, 1, 0.5, 500);
  S.add(new THREE.HemisphereLight('#e6f6ff', '#8a6f52', 1.7));
  const sun = new THREE.DirectionalLight('#fff0d2', 3.2); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); Object.assign(sun.shadow.camera, { left: -45, right: 45, top: 45, bottom: -30, near: 1, far: 160 }); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.05; S.add(sun, sun.target);
  const std = (c, r = 0.85, m = 0) => new THREE.MeshStandardMaterial({ color: c, roughness: r, metalness: m });

  // ---------- canyon
  const rnd = mulberry(7), noise = (x, y, z) => Math.sin(x * 0.31 + z * 0.23) * 1.5 + Math.sin(y * 0.5 + x * 0.17) * 0.9 + Math.sin(z * 0.61 + y * 0.29) * 1.1;
  const rock = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, flatShading: true });
  const cA = new THREE.Color('#b8683f'), cB = new THREE.Color('#d99a63'), cC = new THREE.Color('#8f4a30'), tmp = new THREE.Color();
  for (const sd of [-1, 1]) for (const [z0, z1] of [[-110, -T], [0, POOL + 1]]) {
    const L = z1 - z0, g = new THREE.PlaneGeometry(L, 52, Math.max(3, Math.round(L / 3)), 22), p = g.attributes.position, col = [];
    for (let i = 0; i < p.count; i++) { const z = z0 + L / 2 + p.getX(i), y = p.getY(i) + 18, up = clamp((y + 6) / 50, 0, 1), sp = z < -T ? clamp((-T - z) / 40, 0, 1) * 9 : 0;
      const x = HALF - 4 + up * 13 + sp + noise(sd * 9, y, z) * (z < -T - 1 ? 1.2 : 0.5); p.setXYZ(i, sd * x, y, z); const band = Math.sin(y * 0.95 + Math.sin(z * 0.08) * 1.5); tmp.copy(cA).lerp(band > 0 ? cB : cC, Math.abs(band) * 0.75); col.push(tmp.r, tmp.g, tmp.b); }
    g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3)); g.computeVertexNormals(); const m = new THREE.Mesh(g, rock.clone()); m.material.side = THREE.DoubleSide; m.receiveShadow = true; S.add(m);
  }
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(130, 130), std('#c58d5c', 1)); ground.rotation.x = -Math.PI / 2; ground.position.set(0, -5, -T - 60); ground.receiveShadow = true; S.add(ground);
  const river = new THREE.Mesh(new THREE.PlaneGeometry(15, 110, 1, 1), new THREE.MeshStandardMaterial({ color: '#2f8f98', roughness: 0.18, metalness: 0.1 })); river.rotation.x = -Math.PI / 2; river.position.set(0, -4.85, -T - 55); river.receiveShadow = true; S.add(river);
  const tree = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 3.4, 6), std('#4d6b3a', 1), 70), o3 = new THREE.Object3D(); tree.castShadow = true;
  for (let i = 0; i < 70; i++) { const s = rnd() < 0.5 ? -1 : 1; o3.position.set(s * (10 + rnd() * 9), -3.6, -T - 8 - rnd() * 80); o3.scale.setScalar(0.55 + rnd() * 0.8); o3.updateMatrix(); tree.setMatrixAt(i, o3.matrix); } S.add(tree);
  const bed = new THREE.Mesh(new THREE.BoxGeometry(HALF * 2, 3, POOL + 0.2), std('#a8835c', 1)); bed.position.set(0, -4.5, POOL / 2); bed.receiveShadow = true; S.add(bed);

  // ---------- concrete texture
  const ct = document.createElement('canvas'); ct.width = ct.height = 512; const cx = ct.getContext('2d'); cx.fillStyle = '#cfcbc0'; cx.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 5200; i++) { cx.fillStyle = `rgba(${rnd() < 0.5 ? '70,65,55' : '255,252,240'},${rnd() * 0.07})`; cx.fillRect(rnd() * 512, rnd() * 512, 1 + rnd() * 5, 1 + rnd() * 9); }
  cx.strokeStyle = 'rgba(70,64,52,.42)'; cx.lineWidth = 3; for (const y of [2, 258]) { cx.beginPath(); cx.moveTo(0, y); cx.lineTo(512, y); cx.stroke(); } cx.beginPath(); cx.moveTo(2, 0); cx.lineTo(2, 256); cx.moveTo(258, 256); cx.lineTo(258, 512); cx.stroke();
  const ctex = new THREE.CanvasTexture(ct); ctex.wrapS = ctex.wrapT = THREE.RepeatWrapping; ctex.repeat.set(0.11, 0.17); ctex.colorSpace = THREE.SRGBColorSpace; ctex.anisotropy = 8;
  const concrete = new THREE.MeshStandardMaterial({ map: ctex, roughness: 0.95 });

  // ---------- things rebuilt for each gate
  const G = new THREE.Group(); S.add(G); let g = null, crest = 20, gateM = null, arms = null, level = 0, levelTo = 0;
  const free = (o) => o.traverse((m) => { if (m.geometry) m.geometry.dispose(); });
  const trap = (gg, pad = 0) => { const s = new THREE.Shape(), t = gg.wt / 2 + pad, b = gg.wb / 2 + pad; s.moveTo(-b, -pad); s.lineTo(b, -pad); s.lineTo(t, gg.h + pad); s.lineTo(-t, gg.h + pad); s.closePath(); return s; };
  const mesh = (geo, mat, x = 0, y = 0, z = 0, cast = true) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = cast; m.receiveShadow = true; return m; };
  const steel = std('#f05a1a', 0.5, 0.25), dark = std('#3b4a50', 0.5, 0.6), rail = std('#f6c445', 0.5, 0.2);
  // water
  const wMat = new THREE.MeshStandardMaterial({ color: '#158a97', transparent: true, opacity: 0.2, roughness: 0.1, depthWrite: false, side: THREE.DoubleSide });
  const face = mesh(new THREE.PlaneGeometry(HALF * 2, 1), wMat, 0, 0, POOL, false); face.renderOrder = 5; S.add(face);
  const surfG = new THREE.PlaneGeometry(HALF * 2, POOL, 60, 10); surfG.rotateX(-Math.PI / 2); const base = surfG.attributes.position.array.slice();
  const surf = mesh(surfG, new THREE.MeshStandardMaterial({ color: '#4fc3cc', emissive: '#1f8f9b', emissiveIntensity: 0.75, transparent: true, opacity: 0.8, roughness: 0.25, side: THREE.DoubleSide, depthWrite: false }), 0, 0, POOL / 2, false); surf.renderOrder = 6; S.add(surf);
  const edge = mesh(new THREE.BoxGeometry(HALF * 2, 0.09, 0.09), new THREE.MeshBasicMaterial({ color: '#f4ffff' }), 0, 0, POOL, false); edge.renderOrder = 7; S.add(edge);
  // probe strip across the gate
  const pg = new THREE.Group(); const pMat = new THREE.MeshBasicMaterial({ color: '#ffffff', transparent: true, depthTest: false, toneMapped: false }); const strip = new THREE.Mesh(new THREE.BoxGeometry(1, 0.16, 0.12), pMat), k1 = new THREE.Mesh(new THREE.SphereGeometry(0.24, 16, 12), pMat), k2 = k1.clone(); strip.renderOrder = k1.renderOrder = k2.renderOrder = 15; pg.add(strip, k1, k2); pg.visible = false; S.add(pg); let probe = 1;
  // arrows for pressure
  const shaft = new THREE.CylinderGeometry(0.085, 0.085, 1, 8); shaft.translate(0, 0.5, 0); const head = new THREE.ConeGeometry(0.26, 0.6, 10); head.translate(0, -0.3, 0);
  const aMat = new THREE.MeshBasicMaterial({ color: '#ffd23f', transparent: true, toneMapped: false }), NA = 120, aS = new THREE.InstancedMesh(shaft, aMat, NA), aH = new THREE.InstancedMesh(head, aMat, NA); aS.renderOrder = aH.renderOrder = 12; aS.frustumCulled = aH.frustumCulled = false; const arrows = new THREE.Group(); arrows.add(aS, aH); arrows.visible = false; S.add(arrows); let arrowT = 0;
  // student's shape
  let ghost = new THREE.Group(); S.add(ghost); let axisG = new THREE.Group(); S.add(axisG);
  // spray
  const NP = 3600, P = Array.from({ length: NP }, () => ({ l: 0 })), dropG = new THREE.SphereGeometry(0.1, 5, 4), drops = new THREE.InstancedMesh(dropG, new THREE.MeshStandardMaterial({ color: '#e9fbff', roughness: 0.3, emissive: '#9fd9e2', emissiveIntensity: 0.35 }), NP); drops.frustumCulled = false; drops.visible = false; S.add(drops);
  const jc = document.createElement('canvas'); jc.width = 256; jc.height = 256; { const q = jc.getContext('2d'); q.fillStyle = '#a9dde4'; q.fillRect(0, 0, 256, 256); for (let i = 0; i < 420; i++) { q.fillStyle = `rgba(${rnd() < 0.72 ? '255,255,255' : '70,165,178'},${0.12 + rnd() * 0.4})`; q.fillRect(rnd() * 256, rnd() * 256, 1 + rnd() * 5, 30 + rnd() * 150); } }
  const jtex = new THREE.CanvasTexture(jc); jtex.wrapS = jtex.wrapT = THREE.RepeatWrapping; jtex.colorSpace = THREE.SRGBColorSpace;
  const jetMat = new THREE.MeshStandardMaterial({ map: jtex, roughness: 0.35, side: THREE.DoubleSide, emissive: '#8fd0da', emissiveIntensity: 0.18 });
  const JS = 44, JR = 36, jetG = new THREE.BufferGeometry(); { const uv = [], ix = []; for (let i = 0; i <= JS; i++) for (let j = 0; j <= JR; j++) { uv.push((j / JR) * 4, (i / JS) * 2.2); if (i < JS && j < JR) { const a = i * (JR + 1) + j, b = a + JR + 1; ix.push(a, b, a + 1, b, b + 1, a + 1); } } jetG.setAttribute('position', new THREE.BufferAttribute(new Float32Array((JS + 1) * (JR + 1) * 3), 3)); jetG.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); jetG.setIndex(ix); }
  // soft mist where the water lands
  const mc = document.createElement('canvas'); mc.width = mc.height = 64; { const q = mc.getContext('2d'), gr = q.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, 'rgba(255,255,255,.55)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = gr; q.fillRect(0, 0, 64, 64); }
  const NM = 90, mistG = new THREE.BufferGeometry(); mistG.setAttribute('position', new THREE.BufferAttribute(new Float32Array(NM * 3), 3)); const mist = new THREE.Points(mistG, new THREE.PointsMaterial({ map: new THREE.CanvasTexture(mc), size: 8, transparent: true, opacity: 0.5, depthWrite: false })); mist.frustumCulled = false; mist.visible = false; mist.renderOrder = 9; S.add(mist); const MP = Array.from({ length: NM }, () => [rnd(), rnd(), rnd(), rnd()]);
  function shapeJet(reach, thick, t) { // sweep the gate opening along a falling path
    const p = jetG.attributes.position, hh = g.h / 2; let k = 0;
    for (let i = 0; i <= JS; i++) { const q = (i / JS) * reach, zz = -1.2 - q * 20, drop = 4.4 * Math.max(0, q - 0.04) ** 2, sp = 1 + q * 0.55, sq = (1 - q * 0.5) * thick, cy = hh * (1 - q * 0.35) - drop * 1.05;
      for (let j = 0; j <= JR; j++) { const a = (j / JR) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), n = Math.max(Math.abs(c), Math.abs(s)), sx = c / (0.35 + 0.65 * n), sy = s / (0.35 + 0.65 * n), yy = clamp(sy, -1, 1) * hh, w = wAt(g, clamp(hh - yy, 0, g.h)) / 2, wob = (Math.sin(a * 5 + t * 9 - q * 16) + Math.sin(a * 9 - t * 13 - q * 23)) * 0.13 * q; p.setXYZ(k++, clamp(sx, -1, 1) * w * 0.97 * sp + c * wob * 2, Math.max(-4.9, cy + yy * sq * 0.97 + s * wob * 1.5), zz); } }
    p.needsUpdate = true; jetG.computeVertexNormals(); jtex.offset.y = -t * 1.9;
  } let jet = null;

  function setGate(ng, room = 0) {
    g = { ...ng }; crest = g.h + g.d + Math.max(room, 2) + 2.5; free(G); G.clear();
    const wall = new THREE.Shape(); wall.moveTo(-HALF - 6, -5); wall.lineTo(HALF + 6, -5); wall.lineTo(HALF + 6, crest); wall.lineTo(-HALF - 6, crest); wall.closePath(); wall.holes.push(trap(g));
    G.add(mesh(new THREE.ExtrudeGeometry(wall, { depth: T, bevelEnabled: false }), concrete, 0, 0, -T));
    const fr = trap(g, 0.45); fr.holes.push(trap(g)); for (const z of [0, -T - 0.18]) G.add(mesh(new THREE.ExtrudeGeometry(fr, { depth: 0.18, bevelEnabled: false }), dark, 0, 0, z));
    G.add(mesh(new THREE.BoxGeometry(HALF * 2 + 12, 0.7, T + 2.2), concrete, 0, crest + 0.35, -T / 2));
    for (const z of [0.9, -T - 0.9]) for (const y of [1.2, 1.75]) G.add(mesh(new THREE.BoxGeometry(HALF * 2 + 12, 0.07, 0.07), rail, 0, crest + y, z));
    const post = new THREE.InstancedMesh(new THREE.BoxGeometry(0.08, 1.1, 0.08), rail, 60); for (let i = 0; i < 60; i++) { o3.rotation.set(0, 0, 0); o3.scale.setScalar(1); o3.position.set(-HALF - 3 + (i % 30) * 2, crest + 1.25, i < 30 ? 0.9 : -T - 0.9); o3.updateMatrix(); post.setMatrixAt(i, o3.matrix); } G.add(post);
    for (const s of [-1, 1]) { const x = s * (Math.max(g.wt, g.wb) / 2 + 5.5), b = mesh(new THREE.BoxGeometry(2.2, crest + 5, 2.4), concrete, x, (crest - 5) / 2, -T - 1.2); G.add(b); }
    G.add(mesh(new THREE.BoxGeometry(5, 3, 3.4), std('#efe9da', 0.9), 13, crest + 2.2, -T / 2), mesh(new THREE.BoxGeometry(5.6, 0.35, 4), dark, 13, crest + 3.85, -T / 2));
    // gate leaf with ribs on the downstream face
    gateM = new THREE.Group(); const leaf = new THREE.ExtrudeGeometry(trap(g, -0.02), { depth: 0.35, bevelEnabled: false }); gateM.add(mesh(leaf, steel, 0, 0, -0.5));
    for (let z = 0.5; z < g.h; z += 1.25) { const w = wAt(g, z) - 0.35; gateM.add(mesh(new THREE.BoxGeometry(w, 0.2, 0.55), steel, 0, g.h - z, -0.75)); } for (const q of [-0.3, 0, 0.3]) { const x = q * Math.min(g.wt, g.wb); gateM.add(mesh(new THREE.BoxGeometry(0.2, g.h - 0.3, 0.45), steel, x, g.h / 2, -0.7)); } G.add(gateM);
    arms = new THREE.Group(); for (const s of [-1, 1]) for (const f of [0.25, 0.75]) { const y = g.h * f, x = s * Math.min(g.wt, g.wb) * 0.3; const a = mesh(new THREE.CylinderGeometry(0.2, 0.2, T - 1.1, 12), dark, x, y, -0.95 - (T - 1.1) / 2); a.rotation.x = Math.PI / 2; arms.add(a); } for (const f of [0.25, 0.75]) arms.add(mesh(new THREE.BoxGeometry(wAt(g, g.h * (1 - f)), 0.45, 0.45), dark, 0, g.h * f, -T + 0.2)); G.add(arms);
    level = levelTo = g.h + g.d; test = null; drops.visible = mist.visible = false; if (jet) { S.remove(jet); jet = null; } showShape(null); showAxis(null); arrows.visible = false; 
  }
  const textSprite = (t, size = 1, bg = '#0b3c49', fg = '#fff') => { const c = document.createElement('canvas'), x = c.getContext('2d'); x.font = '700 64px Barlow, Arial, sans-serif'; const w = Math.ceil(x.measureText(t).width) + 48; c.width = w; c.height = 92; x.fillStyle = bg; x.beginPath(); x.roundRect(0, 0, w, 92, 20); x.fill(); x.font = '700 64px Barlow, Arial, sans-serif'; x.fillStyle = fg; x.textBaseline = 'middle'; x.fillText(t, 24, 49); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tx, depthTest: false, toneMapped: false })); s.scale.set((size * w) / 92, size, 1); s.renderOrder = 20; return s; };
  function showAxis(ax) {
    free(axisG); axisG.clear(); if (!ax) return; const k = AX[ax], x = -Math.max(g.wt, g.wb) / 2 - 2.6, top = g.h + (ax === 'surf' ? g.d : 0), y0 = ax === 'sill' ? 0 : top, y1 = ax === 'sill' ? g.h : 0, dir = Math.sign(y1 - y0), m = new THREE.MeshBasicMaterial({ color: '#0b3c49' }), L = Math.abs(y1 - y0) + 1.3;
    const a = mesh(new THREE.CylinderGeometry(0.09, 0.09, L, 8), m, x, y0 + (dir * L) / 2, 0.6, false), h = mesh(new THREE.ConeGeometry(0.34, 0.9, 12), m, x, y0 + dir * (L + 0.3), 0.6, false); if (dir < 0) h.rotation.x = Math.PI; axisG.add(a, h);
    for (let i = 0; i <= Math.abs(y1 - y0) + 0.01; i++) axisG.add(mesh(new THREE.BoxGeometry(i ? 0.5 : 1.1, 0.08, 0.08), m, x, y0 + dir * i, 0.6, false));
    const z = textSprite('x = 0', 1.15); z.position.set(x - 2, y0, 0.7); const u = textSprite('x', 1.15); u.position.set(x - 1.2, y0 + dir * (L + 0.2), 0.7); axisG.add(z, u);
  }
  // Draw the shape that the typed width function and limits describe, at true scale on the gate
  function showShape(f, a, b, ax, ok) {
    free(ghost); ghost.clear(); if (!f || !Number.isFinite(a) || !Number.isFinite(b)) return; const pts = [[], []], lo = Math.min(a, b), hi = Math.max(a, b);
    for (let i = 0; i <= 24; i++) { const x = lo + ((hi - lo) * i) / 24, w = clamp(f(x), -30, 30) / 2, y = clamp(g.h - zOf(g, ax, x), -12, 34); if (!Number.isFinite(w)) return; pts[0].push(new THREE.Vector3(-w, y, 0.42)); pts[1].push(new THREE.Vector3(w, y, 0.42)); }
    const loop = [...pts[0], ...pts[1].reverse()]; loop.push(loop[0].clone()); const m = new THREE.MeshBasicMaterial({ color: ok ? '#ffffff' : '#ff2f92', transparent: true, depthTest: false, toneMapped: false });
    for (let i = 1; i < loop.length; i++) { const p = loop[i - 1], q = loop[i], L = p.distanceTo(q); if (L < 0.01) continue; const c = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, L + 0.08, 6), m); c.position.copy(p).lerp(q, 0.5); c.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), q.clone().sub(p).normalize()); c.renderOrder = 14; ghost.add(c); }
  }
  function placeArrows(t) {
    let n = 0; const rows = Math.min(8, Math.round(g.h * 1.25)), q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), new THREE.Vector3(0, 0, -1)), m = new THREE.Matrix4(), v = new THREE.Vector3(), sc = new THREE.Vector3(1, 1, 1);
    for (let r = 0; r < rows; r++) { const z = ((r + 0.5) / rows) * g.h, dep = level - g.h + z, w = wAt(g, z), c = Math.max(1, Math.round(w / 1.6)), L = Math.max(0, dep) * 0.46 * t; for (let i = 0; i < c && n < NA; i++) { const x = ((i + 0.5) / c - 0.5) * w; v.set(x, g.h - z, 0.7 + L); m.compose(v, q, sc.set(1, Math.max(0.001, L - 0.3), 1)); aS.setMatrixAt(n, m); v.set(x, g.h - z, 0.4); m.compose(v, q, sc.set(1, 1, 1)); aH.setMatrixAt(n, m); n++; } }
    aS.count = aH.count = n; aS.instanceMatrix.needsUpdate = aH.instanceMatrix.needsUpdate = true;
  }
  // ---------- load test
  let test = null; // {hold, t, done, cb}
  function runTest(hold, cb) { test = { hold, t: 0, cb }; view('down'); }
  function resetTest() { if (!test) return; const c = { ...g }; setGate(c, crest - c.h - c.d - 2.5); }
  function stepTest(dt) {
    if (!test) return; test.t += dt; const t = test.t, B = 2.5;
    if (test.hold === true) { gateM.position.z = t < 3 ? -0.05 * ease(t / 1.5) + Math.sin(t * 40) * 0.012 * (1 - clamp(t / 3, 0, 1)) : -0.05; if (t > 3.4 && !test.done) { test.done = true; test.cb && test.cb(); } return; }
    const s = clamp((t - 0.9) / (B - 0.9), 0, 1); if (t < B) { gateM.position.z = -0.5 * s * s + Math.sin(t * 46) * 0.05 * s; arms.position.z = gateM.position.z; arms.rotation.x = 0; return; }
    const u = t - B; gateM.position.z = -0.5 - u * 21; gateM.position.y = Math.max(-4.3, 1.5 * u - 5.5 * u * u); gateM.rotation.x = -Math.min(1.52, u * 1.7); gateM.position.z = Math.max(gateM.position.z, -T - 24); arms.visible = false;
    if (!jet) { jet = new THREE.Mesh(jetG, jetMat); jet.frustumCulled = false; jet.castShadow = true; S.add(jet); drops.visible = true; }
    const reach = Math.min(1, 0.05 + u * 1.3), fade = 1 - clamp((u - 4) / 4, 0, 0.45); shapeJet(reach, fade, t); mist.visible = reach >= 1; const mp = mistG.attributes.position; MP.forEach((m, k) => { const f = (m[3] + t * 0.22) % 1; mp.setXYZ(k, (m[0] - 0.5) * g.wb * 2.4, -4.6 + f * 6.5, -T - 14 - m[1] * 9 - f * 3); }); mp.needsUpdate = true;
    levelTo = Math.max(g.h * 0.55, g.h + g.d - u * 1.6);
    if (u > 2.6 && !test.done) { test.done = true; test.cb && test.cb(); }
    let born = 110; for (const p of P) { if (p.l <= 0 && born > 0 && u < 9) { born--; const w = wAt(g, g.h * 0.5), far = rnd() < 0.55; p.x = (rnd() - 0.5) * w * (far ? 1.7 : 1); p.y = far ? -4.6 : rnd() * g.h; p.z = far ? -T - 13 - rnd() * 7 : -T; p.vx = (rnd() - 0.5) * (far ? 13 : 4); p.vy = far ? 4 + rnd() * 10 : (rnd() - 0.3) * 4; p.vz = -(far ? 1 + rnd() * 8 : 15 + rnd() * 8); p.l = 0.7 + rnd() * 1.1; p.s = 0.6 + rnd() * 1.5; } }
  }
  function stepDrops(dt) { if (!drops.visible) return; o3.rotation.set(0, 0, 0); P.forEach((p, i) => { if (p.l > 0) { p.l -= dt; p.vy -= 11 * dt; p.x += p.vx * dt; p.y = Math.max(-4.9, p.y + p.vy * dt); p.z += p.vz * dt; o3.position.set(p.x, p.y, p.z); o3.scale.setScalar(Math.max(0.01, p.s * Math.min(1, p.l * 2))); } else { o3.position.set(0, -90, 0); o3.scale.setScalar(0.001); } o3.updateMatrix(); drops.setMatrixAt(i, o3.matrix); }); drops.instanceMatrix.needsUpdate = true; }

  // ---------- camera
  const C = { x: 0, y: 4, z: 0, yaw: 0.4, pit: 0.1, d: 60 }, Q = { ...C }; let mode = 'title', W = 1, Ht = 1, ins = { r: 0, b: 0, t: 0 }, user = { yaw: 0, pit: 0 }, tt = 0, first = true;
  function view(m) { mode = m; const dn = m === 'title' || m === 'down'; sun.position.set(dn ? 30 : -34, 46, dn ? -46 : 38); sun.target.position.set(0, 4, -3); user = { yaw: 0, pit: 0 }; frame(); if (calm || first || Math.abs(Q.yaw - C.yaw) > 1.2) { Object.assign(C, Q); first = false; } }
  function frame() {
    if (!g) return; const fw = Math.max(120, Math.min(W, W - ins.r)), fh = Math.max(120, Ht - ins.b - ins.t), tan = Math.tan((cam.fov * Math.PI) / 360), fit = (w, h) => Math.max((h * Ht) / (2 * tan * fh), (w * Ht) / (2 * tan * fw)), gw = Math.max(g.wt, g.wb);
    const lv = Math.max(level, levelTo);
    if (mode === 'title') Object.assign(Q, { x: 0, y: 6.5, z: -T, yaw: Math.PI - 0.52, pit: 0.13, d: fit(small() ? 24 : 44, 27) });
    else if (mode === 'down') Object.assign(Q, { x: 0, y: g.h * 0.5 - 0.5, z: -T - 7, yaw: Math.PI - (small() ? 0.3 : 0.68), pit: small() ? 0.3 : 0.2, d: small() ? fit(gw + 8, g.h + 15) : fit(gw + 19, g.h + 15) });
    else if (mode === 'side') Object.assign(Q, { x: -0.5, y: (lv + 1) / 2, z: 2, yaw: 0.92, pit: 0.13, d: fit(gw + 11, lv + 4) });
    else Object.assign(Q, { x: -1.3, y: (lv + 1.4) / 2, z: 0, yaw: 0.3, pit: 0.07, d: fit(gw + (small() ? 7.6 : 9.5), lv + 3.6) });
  }
  function resize(i) { ins = { ...ins, ...i }; W = innerWidth; Ht = innerHeight; R.setSize(W, Ht, false); cam.aspect = W / Ht; frame(); }
  function put(dt) {
    const k = calm ? 1 : 1 - Math.exp(-dt * 2.6); for (const q in Q) C[q] = lerp(C[q], Q[q], k); const yaw = C.yaw + user.yaw + (mode === 'title' && !calm ? Math.sin(tt * 0.12) * 0.07 : 0), pit = clamp(C.pit + user.pit, -0.02, 0.9);
    let sh = 0; if (test && test.hold === false && !calm) sh = test.t < 2.5 ? 0.04 * test.t : Math.max(0, 0.42 - (test.t - 2.5) * 0.16);
    cam.position.set(C.x + Math.sin(yaw) * Math.cos(pit) * C.d + (rnd() - 0.5) * sh, C.y + Math.sin(pit) * C.d + (rnd() - 0.5) * sh, C.z + Math.cos(yaw) * Math.cos(pit) * C.d); cam.lookAt(C.x, C.y, C.z); cam.setViewOffset(W, Ht, ins.r / 2, (ins.b - ins.t) / 2, W, Ht); cam.updateMatrixWorld();
  }
  const v3 = new THREE.Vector3(), project = (x, y, z) => { v3.set(x, y, z).project(cam); return { x: ((v3.x + 1) / 2) * W, y: ((1 - v3.y) / 2) * Ht, on: v3.z < 1 }; };
  // pointer: near the gate moves the probe, elsewhere turns the view
  const ray = new THREE.Raycaster(), plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), hit = new THREE.Vector3(); let drag = null, onProbe = null;
  const at = (e) => { ray.setFromCamera(new THREE.Vector2((e.clientX / W) * 2 - 1, 1 - (e.clientY / Ht) * 2), cam); return ray.ray.intersectPlane(plane, hit); };
  canvas.addEventListener('pointerdown', (e) => { const h = pg.visible && at(e), on = h && h.y > -0.8 && h.y < g.h + 0.8 && Math.abs(h.x) < Math.max(g.wt, g.wb) / 2 + 1; drag = { p: on, x: e.clientX, y: e.clientY }; canvas.setPointerCapture(e.pointerId); if (on) move(e); });
  const move = (e) => { if (!drag) return; if (drag.p) { const h = at(e); if (h && onProbe) onProbe(clamp(Math.round(h.y * 2) / 2, 0, g.h)); } else { user.yaw = clamp(user.yaw - (e.clientX - drag.x) * 0.005, -0.7, 0.7); user.pit = clamp(user.pit + (e.clientY - drag.y) * 0.004, -0.15, 0.7); drag.x = e.clientX; drag.y = e.clientY; } };
  canvas.addEventListener('pointermove', move); for (const n of ['pointerup', 'pointercancel']) canvas.addEventListener(n, () => { drag = null; });

  function step(dt) {
    tt += dt; stepTest(dt); stepDrops(dt); level += (levelTo - level) * (1 - Math.exp(-dt * (calm ? 60 : 1.7))); if (Math.abs(levelTo - level) < 0.004) level = levelTo;
    face.scale.y = level + 3; face.position.y = (level + 3) / 2 - 3; surf.position.y = edge.position.y = level;
    const p = surfG.attributes.position; if (!calm) { for (let i = 0; i < p.count; i++) p.setY(i, Math.sin(base[i * 3] * 0.7 + tt * 1.3) * 0.05 + Math.sin(base[i * 3 + 2] * 1.1 - tt * 1.7 + base[i * 3] * 0.3) * 0.05); p.needsUpdate = true; surfG.computeVertexNormals(); }
    if (pg.visible) { const w = wAt(g, g.h - probe); pg.position.set(0, probe, 0.55); strip.scale.x = w; k1.position.x = -w / 2; k2.position.x = w / 2; }
    if (arrows.visible) { arrowT = Math.min(1, arrowT + dt * (calm ? 99 : 0.9)); placeArrows(ease(arrowT)); }
    put(dt);
  }
  return {
    setGate, view, resize, step, render: () => R.render(S, cam), project, showAxis, showShape, runTest, resetTest,
    probe(y, vis = true) { probe = y; pg.visible = vis; }, set onProbe(f) { onProbe = f; }, raise(r) { levelTo = g.h + g.d + r; frame(); }, arrows(v) { arrows.visible = v; arrowT = 0; },
    snap() { Object.assign(C, Q); level = levelTo; put(0); }, get level() { return level; }, get gate() { return g; }, get mode() { return mode; },
  };
}
