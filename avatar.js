// Procedural, rigged avatar: joints are real pivots (hip → knee → ankle, shoulder → elbow → wrist,
// hips → spine → head), so limbs rotate instead of sliding. No two surfaces share a plane
// (that caused z-fighting flicker on the old hair/face).
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const COL = {
  skin: 0xd4956a, shirt: 0x24508f, placket: 0x1c4178, collar: 0xf2f2f2,
  pants: 0x1e2638, belt: 0x3a2a1c, shoe: 0x15151a, hair: 0x1a1410,
  eyeWhite: 0xf4f4f4, iris: 0x3b2a1e, lips: 0x9a4a3e, frame: 0x1c1c28,
};

const LEG = 0.95;          // hip-to-sole length, used for step length and pelvis drop
const HIP_H = 1.04;        // pelvis height when standing

const damp   = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const clamp  = (x, a, b) => Math.min(b, Math.max(a, x));
const smooth = (e0, e1, x) => { const t = clamp((x - e0) / (e1 - e0), 0, 1); return t * t * (3 - 2 * t); };
const lerp   = (a, b, t) => a + (b - a) * t;

export class Avatar {
  constructor() {
    this.root = new THREE.Group();
    this.root.rotation.order = 'YXZ';           // yaw first, then lean
    this.t = 0; this.phase = 0; this.gait = 0;
    this.lean = 0; this.turnLean = 0; this.prevSpeed = 0;
    this.blinkIn = 2 + Math.random() * 3; this.blinkT = 0;
    this.em = { type: 'none', t: 0, dur: 0 };

    const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, ...o });
    const M = {
      skin: mat(COL.skin, { roughness: 0.6 }), shirt: mat(COL.shirt), placket: mat(COL.placket),
      collar: mat(COL.collar), pants: mat(COL.pants, { roughness: 0.85 }), belt: mat(COL.belt, { roughness: 0.5 }),
      shoe: mat(COL.shoe, { roughness: 0.45 }), hair: mat(COL.hair, { roughness: 0.9 }),
      eyeWhite: mat(COL.eyeWhite, { roughness: 0.3 }), iris: mat(COL.iris, { roughness: 0.3 }),
      lips: mat(COL.lips), frame: mat(COL.frame, { metalness: 0.6, roughness: 0.3 }),
    };
    const add = (parent, geo, m, x = 0, y = 0, z = 0) => {
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z); mesh.castShadow = true;
      parent.add(mesh); return mesh;
    };
    const joint = (parent, x = 0, y = 0, z = 0) => {
      const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g); return g;
    };
    const rbox = (w, h, d, r) => new RoundedBoxGeometry(w, h, d, 3, r);
    const limb = (r, len) => new THREE.CapsuleGeometry(r, len, 6, 12);

    // ── Pelvis & legs ─────────────────────────────────────────────────────────
    const hips = this.hips = joint(this.root, 0, HIP_H, 0);
    add(hips, rbox(0.46, 0.22, 0.27, 0.07), M.pants);
    add(hips, rbox(0.49, 0.06, 0.30, 0.025), M.belt, 0, 0.085, 0);

    this.thigh = []; this.knee = []; this.ankle = [];
    [1, -1].forEach(side => {                    // +x is the avatar's left (it faces +z)
      const thigh = joint(hips, side * 0.12, -0.05, 0);
      add(thigh, limb(0.095, 0.30), M.pants, 0, -0.23, 0);
      const knee = joint(thigh, 0, -0.46, 0);
      add(knee, limb(0.08, 0.30), M.pants, 0, -0.22, 0);
      const ankle = joint(knee, 0, -0.44, 0);
      add(ankle, rbox(0.15, 0.09, 0.27, 0.035), M.shoe, 0, -0.045, 0.05);
      this.thigh.push(thigh); this.knee.push(knee); this.ankle.push(ankle);
    });

    // ── Torso ─────────────────────────────────────────────────────────────────
    const spine = this.spine = joint(hips, 0, 0.05, 0);
    this.torso = add(spine, rbox(0.50, 0.62, 0.28, 0.09), M.shirt, 0, 0.31, 0);
    add(spine, new THREE.BoxGeometry(0.03, 0.36, 0.012), M.placket, 0, 0.30, 0.142);
    add(spine, new THREE.CylinderGeometry(0.095, 0.12, 0.07, 16), M.collar, 0, 0.635, 0);
    add(spine, new THREE.CylinderGeometry(0.065, 0.075, 0.14, 12), M.skin, 0, 0.69, 0);

    // ── Arms ──────────────────────────────────────────────────────────────────
    this.shoulder = []; this.elbow = []; this.wrist = []; this.side = [1, -1];
    [1, -1].forEach(side => {
      const shoulder = joint(spine, side * 0.34, 0.55, 0);
      add(shoulder, new THREE.SphereGeometry(0.085, 16, 12), M.shirt);
      add(shoulder, limb(0.075, 0.22), M.shirt, 0, -0.15, 0);
      const elbow = joint(shoulder, 0, -0.31, 0);
      add(elbow, limb(0.062, 0.20), M.skin, 0, -0.14, 0);
      const wrist = joint(elbow, 0, -0.29, 0);
      add(wrist, rbox(0.075, 0.13, 0.10, 0.03), M.skin, 0, -0.06, 0);
      this.shoulder.push(shoulder); this.elbow.push(elbow); this.wrist.push(wrist);
    });

    // ── Head ──────────────────────────────────────────────────────────────────
    const head = this.head = joint(spine, 0, 0.74, 0);
    add(head, rbox(0.38, 0.44, 0.38, 0.1), M.skin, 0, 0.22, 0);          // face plane z = 0.19
    [1, -1].forEach(s => add(head, rbox(0.04, 0.09, 0.06, 0.015), M.skin, s * 0.195, 0.22, 0)); // ears

    // Hair: every outer face sits clearly outside the head (≥ 1.5 cm), never coplanar.
    add(head, rbox(0.41, 0.17, 0.41, 0.07), M.hair, 0, 0.40, 0.005);       // cap
    add(head, rbox(0.39, 0.22, 0.08, 0.03), M.hair, 0, 0.27, -0.18);       // back
    add(head, rbox(0.30, 0.05, 0.04, 0.015), M.hair, 0, 0.345, 0.20);      // fringe
    [1, -1].forEach(s => add(head, rbox(0.03, 0.14, 0.20, 0.01), M.hair, s * 0.2, 0.31, -0.06)); // sides

    // Face (layered outward from z = 0.19)
    this.eyes = [];
    [1, -1].forEach(s => {
      const eye = joint(head, s * 0.08, 0.245, 0);
      add(eye, rbox(0.07, 0.045, 0.02, 0.008), M.eyeWhite, 0, 0, 0.197);
      add(eye, new THREE.BoxGeometry(0.032, 0.036, 0.01), M.iris, 0, -0.002, 0.209);
      this.eyes.push(eye);
      add(head, new THREE.TorusGeometry(0.05, 0.006, 6, 24), M.frame, s * 0.08, 0.245, 0.222);
      const brow = add(head, rbox(0.075, 0.018, 0.02, 0.006), M.hair, s * 0.08, 0.305, 0.198);
      brow.rotation.z = s * -0.08;
    });
    add(head, new THREE.BoxGeometry(0.06, 0.008, 0.008), M.frame, 0, 0.25, 0.222);   // bridge
    add(head, rbox(0.045, 0.08, 0.05, 0.015), M.skin, 0, 0.19, 0.2);                 // nose
    this.mouth = add(head, rbox(0.10, 0.022, 0.015, 0.006), M.lips, 0, 0.11, 0.193);
  }

  emote(type) {
    this.em = { type, t: 0, dur: type === 'wave' ? 2.0 : type === 'jump' ? 1.1 : 0 };
  }

  // speed: signed ground speed (units/s); angVel: yaw rate (rad/s)
  update(dt, { speed, maxSpeed, angVel }) {
    this.t += dt;
    const t = this.t;
    const dir = speed < -0.01 ? -1 : 1;
    const walk = clamp(Math.abs(speed) / maxSpeed, 0, 1);
    const turnStep = clamp(Math.abs(angVel) / 2.4, 0, 1) * (1 - walk) * 0.45;
    this.gait = damp(this.gait, Math.max(walk, turnStep), 8, dt);
    const g = this.gait, idle = 1 - g;

    // Phase advances with distance travelled so feet don't skate; turning in place shuffles.
    const ampLeg = 0.12 + 0.43 * walk;
    const stepLen = Math.max(0.35, 2 * LEG * Math.sin(ampLeg));
    this.phase += (speed * dt / stepLen) * Math.PI + Math.abs(angVel) * dt * 1.8 * (1 - walk);

    const accel = (speed - this.prevSpeed) / Math.max(dt, 1e-3);
    this.prevSpeed = speed;
    this.lean = damp(this.lean, clamp(accel * 0.025, -0.12, 0.12), 6, dt);
    this.turnLean = damp(this.turnLean, -angVel * 0.07 * walk, 6, dt);

    const s = Math.sin(this.phase), c = Math.cos(this.phase);
    const breath = Math.sin(t * 1.7);

    // ── Base pose: walk cycle blended with idle ───────────────────────────────
    const A = ampLeg * g;
    const pose = {
      rootY: 0,
      hipsX: 0.02 * Math.sin(t * 0.45) * idle,
      // Pelvis drops when both feet are planted (legs spread), as a real leg would.
      hipsY: HIP_H - LEG * (1 - Math.cos(A * Math.abs(s))) - 0.015 * g,
      hipsYaw: -0.12 * g * s,
      hipsRoll: 0.035 * g * c + 0.03 * Math.sin(t * 0.45) * idle,
      spineX: 0.06 * g * dir + this.lean,
      spineRoll: 0,
      thigh: [0, 0], knee: [0, 0], ankle: [0, 0],
      shX: [0, 0], shZ: [0, 0], elX: [0, 0], elZ: [0, 0], wrZ: [0, 0],
      headX: 0.04 * Math.sin(t * 0.6) * idle,
      headY: (0.3 * Math.sin(t * 0.37) + 0.15 * Math.sin(t * 0.91)) * idle,
      headZ: 0,
    };
    pose.spineYaw = -pose.hipsYaw * 1.5;                  // shoulders counter-rotate
    pose.spineRoll = -pose.hipsRoll * 0.8;

    for (let i = 0; i < 2; i++) {
      const ph = this.phase + i * Math.PI;
      const si = Math.sin(ph), ci = Math.cos(ph);
      const swing = Math.max(0, ci * dir);              // leg moving forward → lift
      pose.thigh[i] = -A * si;
      pose.knee[i]  = g * (0.12 + 0.7 * swing * walk + 0.35 * swing * turnStep);
      pose.ankle[i] = -(pose.thigh[i] + pose.knee[i]) * 0.8;
      pose.shX[i]   = 0.42 * g * si;                     // arm opposite to same-side leg
      pose.shZ[i]   = this.side[i] * (0.07 + 0.015 * breath * idle);
      pose.elX[i]   = -(0.12 + 0.35 * g * Math.max(0, -si));
    }

    // ── Emotes, blended with an envelope ───────────────────────────────────────
    const em = this.em;
    if (em.type !== 'none') {
      em.t += dt;
      const et = em.t, p = et / em.dur;
      if (em.type === 'wave') {
        const e = smooth(0, 0.3, et) * (1 - smooth(em.dur - 0.4, em.dur, et));
        const R = 1;                                      // right arm (−x)
        pose.shZ[R] = lerp(pose.shZ[R], -2.35, e);
        pose.shX[R] = lerp(pose.shX[R], -0.25, e);
        pose.elX[R] = lerp(pose.elX[R], -0.25, e);
        pose.elZ[R] = -e * (0.8 + 0.4 * Math.sin(et * 10));   // forearm upright, waving
        pose.wrZ[R] = e * 0.2 * Math.sin(et * 10 - 0.6);
        pose.headZ += e * 0.08; pose.headY = lerp(pose.headY, 0.12, e);
        pose.spineRoll += e * 0.05;
      } else if (em.type === 'jump') {
        const crouch = smooth(0.0, 0.2, p) * (1 - smooth(0.2, 0.3, p));
        const land   = smooth(0.72, 0.8, p) * (1 - smooth(0.85, 1.0, p));
        const air    = smooth(0.22, 0.32, p) * (1 - smooth(0.68, 0.78, p));
        const airT   = clamp((p - 0.25) / 0.5, 0, 1);
        const bend   = Math.max(crouch, land * 0.8);
        pose.rootY  = 4 * 0.75 * airT * (1 - airT);
        pose.hipsY -= 0.16 * bend;                        // knees/ankles keep feet flat
        pose.spineX += 0.25 * bend;
        for (let i = 0; i < 2; i++) {
          const tuck = 0.45 * air * Math.sin(Math.PI * airT);
          pose.thigh[i] += -0.6 * bend - tuck;
          pose.knee[i]  +=  1.2 * bend + tuck * 1.8;
          pose.ankle[i] += -0.6 * bend;
          pose.shX[i]    = lerp(pose.shX[i], 0.6, crouch);
          pose.shX[i]    = lerp(pose.shX[i], -2.5, air);
          pose.shZ[i]   += this.side[i] * 0.3 * air;
          pose.elX[i]    = lerp(pose.elX[i], -0.2, air);
        }
      }
      if (em.t >= em.dur) em.type = 'none';
    }

    // ── Blink ─────────────────────────────────────────────────────────────────
    this.blinkIn -= dt;
    if (this.blinkIn <= 0) { this.blinkT = 0.14; this.blinkIn = 2.5 + Math.random() * 3.5; }
    this.blinkT = Math.max(0, this.blinkT - dt);
    const lid = this.blinkT > 0 ? 0.12 : 1;

    // ── Apply ─────────────────────────────────────────────────────────────────
    this.root.position.y = pose.rootY;
    this.root.rotation.z = this.turnLean;
    this.hips.position.set(pose.hipsX, pose.hipsY, 0);
    this.hips.rotation.set(0, pose.hipsYaw, pose.hipsRoll);
    this.spine.rotation.set(pose.spineX, pose.spineYaw, pose.spineRoll);
    this.torso.scale.set(1 + 0.008 * breath * idle, 1 + 0.012 * breath * idle, 1 + 0.008 * breath * idle);
    for (let i = 0; i < 2; i++) {
      this.thigh[i].rotation.set(pose.thigh[i], 0, -pose.hipsRoll);   // legs stay vertical
      this.knee[i].rotation.x  = pose.knee[i];
      this.ankle[i].rotation.x = pose.ankle[i];
      this.shoulder[i].rotation.set(pose.shX[i], 0, pose.shZ[i]);
      this.elbow[i].rotation.set(pose.elX[i], 0, pose.elZ[i]);
      this.wrist[i].rotation.z = pose.wrZ[i];
      this.eyes[i].scale.y = lid;
    }
    // Head stabilises against torso motion, like a real gaze.
    this.head.rotation.set(
      pose.headX - pose.spineX * 0.7,
      pose.headY - (pose.hipsYaw + pose.spineYaw) * 0.9,
      pose.headZ - pose.spineRoll * 0.5
    );
  }
}
