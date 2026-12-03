import * as THREE from 'three';
import { SECTIONS, homeBody } from './content.js?v=3';
import { Avatar } from './avatar.js?v=3';

// ─── WALL CONFIG ─────────────────────────────────────────────────────────────
const WALL_CFG = [
  { sIdx: 4, label: 'Education'  },
  { sIdx: 5, label: 'Contact'    },
  { sIdx:-1, label: ''           },
  { sIdx: 1, label: 'About'      },
  { sIdx: 2, label: 'Skills'     },
  { sIdx: 3, label: 'Experience' },
];

// ─── SCENE THEMES ────────────────────────────────────────────────────────────
// One palette per UI theme (see style.css). Light intensities are multiplied by LI.
// `walls` follows WALL_CFG order; light-theme wall colors are darkened to keep ≥ 4.5:1
// against the light background, high-contrast ones are pure, saturated hues on black.
const SCENE_THEMES = {
  dark: {
    bg: 0x07101c, fog: 0.018,
    ambient: [0x1a2845, 0.9], sun: [0x5090d0, 1.2], fill: [0x2040a0, 0.4], top: [0x60aaff, 0.8],
    floor: 0x0a1828, grid: [0x1a3050, 0x0d1825], ground: 0x060e18,
    buildings: [0x0e2040, 0x091525], caps: [0x2060a0, 1.8],
    disc: [0x2060a0, 0.7, 0.4], rim: [0x3070c0, 1.2, 0.6], playerGlow: [0x3070c0, 1.0, 0.35],
    particles: [0x4070b0, 0.5],
    walls: [0xb89420, 0x20a0c0, 0x304060, 0x3a80d0, 0x20c070, 0xb030d0],
    wall: { glow: [0.15, 1.2], opacity: [0.22, 0.45], bar: [3.0, 4.0], light: 2.0, ring: [0.5, 0.2], edges: false },
    label: { text: '#d0eaff', glow: '#88ccff', blur: 30 },
  },
  light: {
    bg: 0xe6ecf5, fog: 0.012,
    ambient: [0xffffff, 0.75], sun: [0xfff4e0, 1.0], fill: [0xb8cdf0, 0.4], top: [0xffffff, 0.2],
    floor: 0xc9d3e2, grid: [0x7d8ea8, 0xaab7cb], ground: 0xd8e0ec,
    buildings: [0xa9b8cf, 0xbcc8da], caps: [0x1d5fb0, 0.4],
    disc: [0x1d5fb0, 0.3, 0.35], rim: [0x1d5fb0, 0.4, 0.8], playerGlow: [0x1d5fb0, 0.3, 0.3],
    particles: [0x1d5fb0, 0.25],
    walls: [0x8a6a00, 0x0b7790, 0x9aa8bf, 0x1f5fae, 0x127a45, 0x8a1fa6],
    wall: { glow: [0.05, 0.4], opacity: [0.3, 0.35], bar: [0.6, 1.0], light: 0.8, ring: [0.2, 0.3], edges: false },
    label: { text: '#0f1a2e', glow: 'rgba(255,255,255,0.95)', blur: 14 },
  },
  contrast: {
    bg: 0x000000, fog: 0,
    ambient: [0xffffff, 0.6], sun: [0xffffff, 1.2], fill: [0xffffff, 0.3], top: [0xffffff, 0.4],
    floor: 0x000000, grid: [0xffffff, 0x5a5a5a], ground: 0x000000,
    buildings: [0x2a2a2a, 0x1c1c1c], caps: [0xffffff, 1.0],
    disc: [0xffd400, 1.0, 0.6], rim: [0xffffff, 1.0, 1.0], playerGlow: [0xffd400, 1.0, 0.6],
    particles: null,
    walls: [0xffd400, 0x00e5ff, 0x808080, 0x4da3ff, 0x3dff8a, 0xff6bff],
    wall: { glow: [0.2, 0.5], opacity: [0.3, 0.3], bar: [2.0, 3.0], light: 1.5, ring: [0.6, 0.4], edges: true },
    label: { text: '#ffffff', plate: '#000000', stroke: '#ffffff' },
  },
};

// ─── CONSTANTS ───────────────────────────────────────────────────────────────
const HEX_A    = 8;
const WALL_H   = 3.8;
const WALL_W   = HEX_A * 2 / Math.sqrt(3);
const PROX     = 3.0;
const P_RAD    = 0.35;
const MAX_SPD   = 3.2;   // units/s — a brisk walk for a 2.3-unit-tall character
const TURN_RATE = 2.4;   // rad/s
const CAM_DIST = 5.5;
const CAM_H    = 2.8;

// ─── GLOBALS ─────────────────────────────────────────────────────────────────
let scene, camera, renderer, lastTime = performance.now();
// Three.js >= r155 uses physically based light units; legacy intensities were scaled by PI internally.
const LI = Math.PI;
let ST = SCENE_THEMES.dark;          // active scene theme
const R = { buildings: [], caps: [] }; // theme-dependent scene objects
let rig, playerGlow;
const loco = { speed: 0, angVel: 0 };   // smoothed locomotion state
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
let wallData = [];
let pGeo, pPos;
let totalTime = 0;
let activeSection = 0;
let speechTO = null;

const P = { x: 0, z: 0, angle: 0, moving: false };
const keys = {};

let camAngle = 0;
const camPos = new THREE.Vector3(0, CAM_H, -CAM_DIST);

// ─── INIT ────────────────────────────────────────────────────────────────────
function init() {
  scene = new THREE.Scene();
  ST = SCENE_THEMES[document.documentElement.dataset.theme] || SCENE_THEMES.dark;
  scene.background = new THREE.Color(ST.bg);

  camera = new THREE.PerspectiveCamera(68, innerWidth / innerHeight, 0.1, 200);

  renderer = new THREE.WebGLRenderer({ antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.setSize(innerWidth, innerHeight);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  document.getElementById('canvas-container').appendChild(renderer.domElement);

  buildLights();
  buildArena();
  buildExterior();
  buildAvatar();
  buildParticles();
  applySceneTheme(document.documentElement.dataset.theme);
  window.addEventListener('themechange', e => applySceneTheme(e.detail.theme));

  window.addEventListener('resize', () => {
    camera.aspect = innerWidth / innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(innerWidth, innerHeight);
  });
  window.addEventListener('keydown', e => {
    keys[e.key] = true;
    if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.key)) e.preventDefault();
  });
  window.addEventListener('keyup', e => { keys[e.key] = false; });

  initJoystick();

  document.querySelectorAll('.nav-btn').forEach(b =>
    b.addEventListener('click', () => teleport(+b.dataset.section))
  );
  document.querySelectorAll('.dot').forEach(d =>
    d.addEventListener('click', () => teleport(+d.dataset.section))
  );

  animate();
}

// ─── LIGHTS ──────────────────────────────────────────────────────────────────
function buildLights() {
  R.ambient = new THREE.AmbientLight();
  scene.add(R.ambient);

  const sun = R.sun = new THREE.DirectionalLight();
  sun.position.set(6, 14, 5); sun.castShadow = true;
  sun.shadow.mapSize.set(1024, 1024);
  sun.shadow.camera.left = sun.shadow.camera.bottom = -16;
  sun.shadow.camera.right = sun.shadow.camera.top   =  16;
  sun.shadow.camera.far = 50;
  sun.shadow.bias = -0.0005; sun.shadow.normalBias = 0.02;   // no shadow acne
  scene.add(sun);

  const fill = R.fill = new THREE.DirectionalLight();
  fill.position.set(-5, 3, -5); scene.add(fill);
  const top = R.top = new THREE.PointLight(0xffffff, 0, 20, 1);
  top.position.set(0, 5, 0); scene.add(top);
}

// ─── LABEL TEXTURE ───────────────────────────────────────────────────────────
function makeLabel(text) {
  const cv = document.createElement('canvas');
  cv.width = 512; cv.height = 128;
  const ctx = cv.getContext('2d');
  ctx.clearRect(0, 0, 512, 128);
  const L = ST.label;
  if (L.plate) {
    // High contrast: opaque plate with a solid border instead of a glow.
    ctx.fillStyle = L.plate; ctx.strokeStyle = L.stroke; ctx.lineWidth = 6;
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(20, 10, 472, 108, 18); else ctx.rect(20, 10, 472, 108);
    ctx.fill(); ctx.stroke();
  } else {
    ctx.shadowColor = L.glow; ctx.shadowBlur = L.blur;
  }
  ctx.fillStyle = L.text;
  ctx.font = 'bold 58px Segoe UI, Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 256, 64);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// ─── HEX ARENA ───────────────────────────────────────────────────────────────
function buildArena() {
  const vR = HEX_A / Math.cos(Math.PI / 6);

  const floor = new THREE.Mesh(
    new THREE.CylinderGeometry(vR, vR, 0.12, 6),
    R.floor = new THREE.MeshStandardMaterial({ roughness: 0.8, metalness: 0.2 })
  );
  floor.rotation.y = Math.PI / 6;
  floor.receiveShadow = true;
  scene.add(floor);


  const disc = new THREE.Mesh(
    new THREE.CircleGeometry(1.1, 32),
    R.disc = new THREE.MeshStandardMaterial({ transparent: true })
  );
  disc.rotation.x = -Math.PI / 2; disc.position.y = 0.08; scene.add(disc);

  const rim = new THREE.Mesh(
    new THREE.CylinderGeometry(vR + 0.06, vR + 0.06, 0.14, 6, 1, true),
    R.rim = new THREE.MeshStandardMaterial({ transparent: true, side: THREE.BackSide })
  );
  rim.rotation.y = Math.PI / 6; scene.add(rim);

  wallData = [];
  for (let i = 0; i < 6; i++) {
    const a   = i * Math.PI / 3;
    const wx  = HEX_A * Math.sin(a);
    const wz  = HEX_A * Math.cos(a);
    const cfg = WALL_CFG[i];

    const mat = new THREE.MeshStandardMaterial({ roughness: 0.5, metalness: 0.3, transparent: true });
    const wall = new THREE.Mesh(new THREE.BoxGeometry(WALL_W, WALL_H, 0.22), mat);
    wall.position.set(wx, WALL_H / 2, wz);
    wall.rotation.y = a;
    scene.add(wall);

    // Solid outline, shown only in high contrast.
    const edges = new THREE.LineSegments(new THREE.EdgesGeometry(wall.geometry), new THREE.LineBasicMaterial());
    wall.add(edges);

    const barMat = new THREE.MeshStandardMaterial();
    const baseBar = new THREE.Mesh(new THREE.BoxGeometry(WALL_W, 0.08, 0.26), barMat);
    baseBar.position.set(wx, 0.08, wz);
    baseBar.rotation.y = a; scene.add(baseBar);

    const topBar = new THREE.Mesh(new THREE.BoxGeometry(WALL_W, 0.08, 0.26), barMat.clone());
    topBar.position.set(wx, WALL_H, wz);
    topBar.rotation.y = a; scene.add(topBar);

    let label = null;
    if (cfg.label) {
      label = new THREE.SpriteMaterial({ transparent: true });
      const sp = new THREE.Sprite(label);
      sp.position.set(wx * 0.84, WALL_H * 0.62, wz * 0.84);
      sp.scale.set(3.6, 0.9, 1);
      scene.add(sp);
    }

    const ring = new THREE.MeshStandardMaterial({ transparent: true });
    const fg = new THREE.Mesh(new THREE.CircleGeometry(1.5, 24), ring);
    fg.rotation.x = -Math.PI / 2;
    fg.position.set(wx * 0.72, 0.09, wz * 0.72);
    scene.add(fg);

    const pt = new THREE.PointLight(0xffffff, 0.0, 10, 1);
    pt.position.set(wx * 0.78, WALL_H * 0.5, wz * 0.78);
    scene.add(pt);

    wallData.push({ mat, topBar: topBar.material, baseBar: barMat, pt, a, wx, wz, sIdx: cfg.sIdx,
                    edges: edges, label, labelText: cfg.label, ring });
  }
}

// ─── EXTERIOR ────────────────────────────────────────────────────────────────
function buildExterior() {
  const gnd = new THREE.Mesh(
    new THREE.PlaneGeometry(160, 160),
    R.ground = new THREE.MeshStandardMaterial({ roughness: 0.95 })
  );
  gnd.rotation.x = -Math.PI / 2; gnd.position.y = -0.06; scene.add(gnd);

  const bPos = [
    [-14,-15],[-9,-17],[9,-16],[15,-14],[-17,-11],[17,-11],
    [-12,-20],[12,-19],[1,-23],[-20,-17],[20,-16],[7,-25],[-7,-25],
    [21,-9],[-21,-9],[0,-28],[14,-28],[-14,-28]
  ];
  bPos.forEach(([bx, bz]) => {
    const h = 2 + Math.random() * 8, w = 0.35 + Math.random() * 0.6;
    const bMat = new THREE.MeshStandardMaterial({ roughness: 0.85 });
    R.buildings.push({ mat: bMat, shade: Math.random() > 0.5 ? 0 : 1 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, w * 1.1), bMat);
    b.position.set(bx + (Math.random()-0.5)*2, h/2, bz + (Math.random()-0.5)*2);
    b.castShadow = true; scene.add(b);

    const capMat = new THREE.MeshStandardMaterial();
    R.caps.push(capMat);
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w+0.08, 0.04, w*1.1+0.08), capMat);
    cap.position.set(b.position.x, h+0.02, b.position.z);
    scene.add(cap);
  });
}

// ─── AVATAR ──────────────────────────────────────────────────────────────────
function buildAvatar() {
  rig = new Avatar();
  rig.root.rotation.y = P.angle;
  scene.add(rig.root);

  playerGlow = new THREE.Mesh(
    new THREE.CircleGeometry(0.6, 24),
    R.playerGlow = new THREE.MeshStandardMaterial({ transparent: true })
  );
  playerGlow.rotation.x = -Math.PI / 2; playerGlow.position.y = 0.07; scene.add(playerGlow);
}

// ─── PARTICLES ───────────────────────────────────────────────────────────────
function buildParticles() {
  const N = 700;
  pPos = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pPos[i*3]   = (Math.random()-0.5) * 90;
    pPos[i*3+1] = Math.random() * 28;
    pPos[i*3+2] = (Math.random()-0.5) * 90;
  }
  pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  R.particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.07, transparent: true, sizeAttenuation: true }));
  scene.add(R.particles);
}

// ─── APPLY SCENE THEME ───────────────────────────────────────────────────────
function setGlow(mat, col, intensity, opacity) {
  mat.color.setHex(col); mat.emissive.setHex(col); mat.emissiveIntensity = intensity;
  if (opacity !== undefined) mat.opacity = opacity;
}

function applySceneTheme(name) {
  ST = SCENE_THEMES[name] || SCENE_THEMES.dark;

  scene.background.setHex(ST.bg);
  scene.fog = ST.fog ? new THREE.FogExp2(ST.bg, ST.fog) : null;

  R.ambient.color.setHex(ST.ambient[0]); R.ambient.intensity = ST.ambient[1] * LI;
  R.sun.color.setHex(ST.sun[0]);         R.sun.intensity     = ST.sun[1] * LI;
  R.fill.color.setHex(ST.fill[0]);       R.fill.intensity    = ST.fill[1] * LI;
  R.top.color.setHex(ST.top[0]);         R.top.intensity     = ST.top[1] * LI;

  R.floor.color.setHex(ST.floor);
  R.ground.color.setHex(ST.ground);
  // GridHelper bakes its colors into vertex colors: rebuild it.
  if (R.grid) { scene.remove(R.grid); R.grid.geometry.dispose(); R.grid.material.dispose(); }
  R.grid = new THREE.GridHelper(HEX_A * 2.2, 14, ST.grid[0], ST.grid[1]);
  R.grid.position.y = 0.07; scene.add(R.grid);

  setGlow(R.disc, ...ST.disc);
  setGlow(R.rim, ...ST.rim);
  setGlow(R.playerGlow, ...ST.playerGlow);
  R.buildings.forEach(b => b.mat.color.setHex(ST.buildings[b.shade]));
  R.caps.forEach(m => setGlow(m, ...ST.caps));

  R.particles.visible = !!ST.particles;
  if (ST.particles) { R.particles.material.color.setHex(ST.particles[0]); R.particles.material.opacity = ST.particles[1]; }

  wallData.forEach((w, i) => {
    const col = ST.walls[i];
    w.mat.color.setHex(col); w.mat.emissive.setHex(col);
    setGlow(w.baseBar, col, ST.wall.bar[0]);
    setGlow(w.topBar, col, ST.wall.bar[0]);
    setGlow(w.ring, col, ST.wall.ring[0], ST.wall.ring[1]);
    w.pt.color.setHex(col);
    w.edges.visible = ST.wall.edges;
    w.edges.material.color.setHex(col);
    if (w.label) {
      if (w.label.map) w.label.map.dispose();
      w.label.map = makeLabel(w.labelText);
      w.label.opacity = ST.label.plate ? 1 : 0.9;
      w.label.needsUpdate = true;
    }
  });
}

// ─── HEX CONTAINMENT ─────────────────────────────────────────────────────────
function clampHex(x, z) {
  for (let i = 0; i < 6; i++) {
    const a = i * Math.PI / 3;
    const nx = Math.sin(a), nz = Math.cos(a);
    const d  = x * nx + z * nz;
    if (d > HEX_A - P_RAD) {
      const over = d - (HEX_A - P_RAD);
      x -= nx * over; z -= nz * over;
    }
  }
  return [x, z];
}

// ─── PLAYER UPDATE ───────────────────────────────────────────────────────────
function updatePlayer(dt) {
  const k = n => keys[n];
  const turnIn = (k('ArrowLeft') || k('a') || k('A') || k('_joy_left') ? 1 : 0)
               - (k('ArrowRight') || k('d') || k('D') || k('_joy_right') ? 1 : 0);
  const fwdIn  = (k('ArrowUp') || k('w') || k('W') || k('_joy_fwd') ? 1 : 0)
               - (k('ArrowDown') || k('s') || k('S') || k('_joy_back') ? 1 : 0);

  // Ease in/out instead of instant start/stop; walking backwards is slower.
  loco.angVel = damp(loco.angVel, turnIn * TURN_RATE, 10, dt);
  P.angle += loco.angVel * dt;
  const target = fwdIn * MAX_SPD * (fwdIn < 0 ? 0.55 : 1);
  loco.speed = damp(loco.speed, target, fwdIn ? 5 : 8, dt);
  if (!fwdIn && Math.abs(loco.speed) < 0.02) loco.speed = 0;

  const ox = P.x, oz = P.z;
  [P.x, P.z] = clampHex(P.x + Math.sin(P.angle) * loco.speed * dt, P.z + Math.cos(P.angle) * loco.speed * dt);
  // Real ground speed (lower when sliding along a wall) drives the legs: no moonwalking.
  const ground = dt > 0 ? Math.sign(loco.speed) * Math.hypot(P.x - ox, P.z - oz) / dt : 0;
  P.moving = Math.abs(loco.speed) > 0.15;

  rig.root.position.set(P.x, 0, P.z);
  rig.root.rotation.y = P.angle;
  rig.update(dt, { speed: ground, maxSpeed: MAX_SPD, angVel: loco.angVel });
  playerGlow.position.set(P.x, 0.07, P.z);
}

// ─── CAMERA UPDATE ───────────────────────────────────────────────────────────
function updateCamera(dt) {
  // Camera angle only follows player while moving — freezes when idle/at a section
  if (P.moving) {
    let diff = P.angle - camAngle;
    while (diff >  Math.PI) diff -= 2 * Math.PI;
    while (diff < -Math.PI) diff += 2 * Math.PI;
    camAngle += diff * Math.min(1, dt * 4.5);
  }

  const bx = P.x - Math.sin(camAngle) * CAM_DIST;
  const bz = P.z - Math.cos(camAngle) * CAM_DIST;
  const sp = Math.min(1, dt * 5);
  camPos.x += (bx    - camPos.x) * sp;
  camPos.y += (CAM_H - camPos.y) * sp;
  camPos.z += (bz    - camPos.z) * sp;
  camera.position.copy(camPos);
  camera.lookAt(P.x, 1.6, P.z);
}

// ─── PROXIMITY CHECK ─────────────────────────────────────────────────────────
function checkProximity() {
  let nearWall = -1, nearDist = PROX;

  for (let i = 0; i < 6; i++) {
    const { a, sIdx, mat, topBar, baseBar, pt } = wallData[i];
    const nx = Math.sin(a), nz = Math.cos(a);
    const dist = HEX_A - (P.x * nx + P.z * nz);
    const prox = Math.max(0, 1 - dist / PROX);

    const W = ST.wall;
    mat.emissiveIntensity     = W.glow[0] + prox * W.glow[1];
    mat.opacity               = W.opacity[0] + prox * W.opacity[1];
    topBar.emissiveIntensity  = W.bar[0] + prox * W.bar[1];
    baseBar.emissiveIntensity = W.bar[0] + prox * W.bar[1];
    pt.intensity = prox * W.light * LI;

    if (sIdx >= 0 && dist < nearDist) { nearDist = dist; nearWall = i; }
  }

  if (nearWall >= 0) {
    const newSec = wallData[nearWall].sIdx;
    if (newSec !== activeSection) {
      activeSection = newSec;
      showSection(newSec);
    }
  } else {
    if (activeSection !== -1) {
      activeSection = -1;
      showSection(0);
    }
  }
}

// ─── SHOW SECTION ────────────────────────────────────────────────────────────
function showSection(idx) {
  if (idx === 5) rig.emote('jump');
  else if (idx !== 0) rig.emote('wave');

  const s = SECTIONS[idx];
  const panel = document.getElementById('info-panel');

  if (idx === 0) {
    document.getElementById('panel-eyebrow').textContent = s.eyebrow;
    document.getElementById('panel-heading').textContent = s.heading;
    document.getElementById('panel-body').innerHTML = homeBody();
    panel.classList.remove('hidden');
  } else {
    panel.classList.add('hidden');
    setTimeout(() => {
      document.getElementById('panel-eyebrow').textContent = s.eyebrow;
      document.getElementById('panel-heading').textContent = s.heading;
      document.getElementById('panel-body').innerHTML = s.body;
      panel.classList.remove('hidden');
    }, 280);
  }

  document.getElementById('speech-bubble').classList.remove('hidden');
  document.getElementById('speech-text').textContent = s.speech;
  clearTimeout(speechTO);
  speechTO = setTimeout(() => document.getElementById('speech-bubble').classList.add('hidden'), 4500);

  document.querySelectorAll('.nav-btn, .dot').forEach(b => {
    const on = +b.dataset.section === idx;
    b.classList.toggle('active', on);
    if (on) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current');
  });
  document.getElementById('hint').style.opacity = idx === 0 ? '1' : '0';
}


// ─── TELEPORT ────────────────────────────────────────────────────────────────
function teleport(sIdx) {
  loco.speed = 0;
  if (sIdx === 0) { P.x = 0; P.z = 0; P.angle = 0; return; }
  const wi = wallData.findIndex(w => w.sIdx === sIdx);
  if (wi < 0) return;
  const a = wi * Math.PI / 3;
  P.x = (HEX_A - 2.0) * Math.sin(a);
  P.z = (HEX_A - 2.0) * Math.cos(a);
  // Face back toward center (camera side) after arriving
  P.angle = a + Math.PI;
}

// ─── JOYSTICK ────────────────────────────────────────────────────────────────
function initJoystick() {
  const zone  = document.getElementById('joystick-zone');
  const knob  = document.getElementById('joystick-knob');
  if (!zone) return;

  const R = 33; // max knob travel radius (px)
  let active = false, tid = null, jx = 0, jy = 0;

  function onStart(e) {
    e.preventDefault();
    active = true; tid = e.touches ? e.touches[0].identifier : null;
    update(e);
  }
  function onMove(e) {
    e.preventDefault();
    if (!active) return;
    update(e);
  }
  function onEnd(e) {
    active = false; jx = 0; jy = 0;
    knob.style.transform = 'translate(-50%,-50%)';
    keys['_joy_fwd'] = false; keys['_joy_back'] = false;
    keys['_joy_left'] = false; keys['_joy_right'] = false;
  }
  function update(e) {
    const touch = e.touches ? e.touches[0] : e;
    const rect  = zone.getBoundingClientRect();
    const cx = rect.left + rect.width  / 2;
    const cy = rect.top  + rect.height / 2;
    let dx = touch.clientX - cx;
    let dy = touch.clientY - cy;
    const dist = Math.sqrt(dx*dx + dy*dy);
    if (dist > R) { dx = dx/dist*R; dy = dy/dist*R; }
    jx = dx / R; jy = dy / R;
    knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    // Map joystick to virtual keys
    keys['_joy_fwd']   = jy < -0.25;
    keys['_joy_back']  = jy >  0.25;
    keys['_joy_left']  = jx < -0.25;
    keys['_joy_right'] = jx >  0.25;
  }

  zone.addEventListener('touchstart', onStart, { passive: false });
  zone.addEventListener('touchmove',  onMove,  { passive: false });
  zone.addEventListener('touchend',   onEnd);
  zone.addEventListener('touchcancel',onEnd);
}

// ─── ANIMATE ─────────────────────────────────────────────────────────────────
function animate() {
  requestAnimationFrame(animate);
  const now = performance.now();
  const dt = Math.min((now - lastTime) / 1000, 0.05);
  lastTime = now;
  totalTime += dt;

  updatePlayer(dt);
  checkProximity();
  updateCamera(dt);

  for (let i = 1; i < pPos.length; i += 3) { pPos[i] += 0.004; if (pPos[i] > 28) pPos[i] = 0; }
  pGeo.attributes.position.needsUpdate = true;

  renderer.render(scene, camera);
}

// ─── LOADING ─────────────────────────────────────────────────────────────────
let lp = 0;
const loadBar = document.getElementById('load-bar');
const loadEl  = document.getElementById('loading');
const lInt = setInterval(() => {
  lp += Math.random() * 18 + 5;
  if (lp >= 100) {
    lp = 100; clearInterval(lInt);
    loadBar.style.width = '100%';
    setTimeout(() => {
      loadEl.classList.add('fade');
      setTimeout(() => {
        loadEl.style.display = 'none';
        showSection(0);
        document.getElementById('speech-bubble').classList.remove('hidden');
      }, 800);
    }, 600);
  }
  loadBar.style.width = lp + '%';
}, 120);

try {
  init();
} catch(e) {
  document.getElementById('loading').style.display = 'flex';
  document.getElementById('loading').innerHTML = `<div class="error-box" role="alert">
    <b class="error-title">Error initializing the scene</b>
    ${e.message}
    <pre class="error-stack">${e.stack}</pre>
  </div>`;
}
