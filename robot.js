/* The 3D AI robot that travels with you down every page.
   Each section can carry data-bot="x y scale turn opacity spin":
     x, y   where the robot sits, as a fraction of the viewport (0.5 0.5 = centre)
     scale  1 = full hero size
     turn   base rotation in radians (negative turns it to its left)
     opacity
     spin   extra rotation added as you scroll through that section
   The robot eases between the section under the middle of the screen and the next one.

   createRobotScene() is also used by the project promo videos, so they show the same robot. */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

/* ---------- the robot, its lights and camera (shared with the promo videos) ---------- */

// Lacquer colours taken from the robots in Vannessa's project artwork (the names are kept so pages don't change).
export const ROBOT_COLORS = {
  orange: 0xd9541a, // burnt-orange map scout
  yellow: 0xe8a312, // mustard warehouse robot
  pink: 0xb8141f, // red order-desk robot
  sky: 0x1c3aa8, // cobalt scheduling robot
  violet: 0x5a2470, // plum procurement courier
  mint: 0x1f8f8a // turquoise workshop mechanic
};

export function createRobotScene(renderer) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Warm desk-lamp key light, a soft window fill and a cool rim, like the lighting in the artwork.
  const key = new THREE.DirectionalLight(0xfff0d8, 1.7);
  key.position.set(3, 5, 6);
  const coral = new THREE.PointLight(0xffb25a, 46, 30);
  coral.position.set(-5, 2.5, 3);
  const sky = new THREE.PointLight(0x9cc8ff, 26, 30);
  sky.position.set(5, -1, 3);
  const sun = new THREE.PointLight(0xffd28a, 22, 30);
  sun.position.set(0, 5, -2);
  scene.add(key, coral, sky, sun);

  /* materials */
  // Deep lacquer over gunmetal joints with brass trim, like the toy robots in the project artwork.
  const shell = new THREE.MeshPhysicalMaterial({ color: ROBOT_COLORS.orange, metalness: 0.05, roughness: 0.14, clearcoat: 1, clearcoatRoughness: 0.02, sheen: 0.25, sheenColor: 0xffffff });
  const shellDark = new THREE.MeshPhysicalMaterial({ color: 0x9c98a4, metalness: 0.55, roughness: 0.26, clearcoat: 0.8, clearcoatRoughness: 0.08 });
  const gold = new THREE.MeshPhysicalMaterial({ color: 0xeab14a, metalness: 0.55, roughness: 0.22, clearcoat: 1, clearcoatRoughness: 0.05, emissive: 0x6a4200, emissiveIntensity: 0.55 });
  const brass = new THREE.MeshPhysicalMaterial({ color: 0xf2c46a, metalness: 1, roughness: 0.16, clearcoat: 0.6, clearcoatRoughness: 0.08, emissive: 0x3a2400, emissiveIntensity: 0.35 });
  const eyeMat = new THREE.MeshPhysicalMaterial({ color: 0x050507, metalness: 0.2, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0 });
  const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0c1c, roughness: 0.1, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.02 });
  const iri = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.15, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 900] });
  const glowMat = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const haloMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

  /* model */
  const bot = new THREE.Group(); // positioned by the caller
  const model = new THREE.Group(); // centred inside bot
  model.position.y = 0.55;
  bot.add(model);
  scene.add(bot);

  const head = new THREE.Group();
  model.add(head);

  const skull = new THREE.Mesh(new THREE.SphereGeometry(1, 72, 54), shell);
  skull.scale.set(1.25, 1.05, 1.1);
  head.add(skull);

  const visor = new THREE.Mesh(
    new THREE.SphereGeometry(1.02, 72, 40, Math.PI / 2 - 0.82, 1.64, Math.PI / 2 - 0.46, 0.92),
    visorMat
  );
  visor.scale.copy(skull.scale);
  visor.visible = false; // the artwork robots have their face straight on the lacquer

  // Big glossy black eyes, each with a bright catch-light, as in the artwork.
  const eyes = new THREE.Group();
  head.add(eyes);
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.25, 40, 30), eyeMat);
    eye.scale.set(1, 1.08, 0.55);
    eye.position.set(side * 0.42, 0.1, 1.0);
    eye.rotation.y = side * 0.38;
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.255, 0.025, 12, 48), shellDark);
    rim.position.copy(eye.position);
    rim.rotation.y = eye.rotation.y;
    rim.scale.set(1, 1.08, 1);
    const glint = new THREE.Mesh(new THREE.SphereGeometry(0.06, 20, 14), glowMat(0xffffff));
    glint.position.set(eye.position.x + 0.08, eye.position.y + 0.1, eye.position.z + 0.12);
    eyes.add(eye, rim, glint);
  });

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.03, 10, 40, Math.PI), eyeMat);
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.3, 1.04);
  head.add(smile);

  // Brass ear discs with a gunmetal centre.
  const ears = [];
  [-1, 1].forEach((side) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.36, 0.26, 56), brass);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(side * 1.27, 0.02, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.05, 16, 56), brass);
    ring.rotation.y = Math.PI / 2;
    ring.position.set(side * 1.41, 0.02, 0);
    const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.2, 0.06, 48), shellDark);
    cap.rotation.z = Math.PI / 2;
    cap.position.set(side * 1.41, 0.02, 0);
    head.add(pod, ring, cap);
    ears.push(ring);
  });

  // Brass stalk with a lacquer ball, the same colour as the shell.
  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.5, 16), brass);
  stalk.position.y = 1.27;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.14, 32, 24), shell);
  bulb.position.y = 1.58;
  const bulbHalo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 24), haloMat(0xffd28a, 0.12));
  bulbHalo.position.y = 1.58;
  head.add(stalk, bulb, bulbHalo);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.42, 0.34, 40), brass);
  neck.position.y = -1.2;
  model.add(neck);

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.85, 0.6, 16, 48), shell);
  torso.scale.set(1.15, 1, 0.8);
  torso.position.y = -2.4;
  model.add(torso);
  const belt = new THREE.Mesh(new THREE.TorusGeometry(0.86, 0.07, 16, 64), brass);
  belt.rotation.x = Math.PI / 2;
  belt.scale.set(1.15, 0.8, 1);
  belt.position.y = -3.05;
  model.add(belt);

  // Limbs hang from joint groups so poses are just joint angles.
  const limb = (r, len, mat) => new THREE.Mesh(new THREE.CapsuleGeometry(r, len, 10, 28), mat || shell);
  const joint = (r) => new THREE.Mesh(new THREE.SphereGeometry(r, 32, 24), shellDark);
  const joints = {};
  [-1, 1].forEach((side) => {
    const key = side < 0 ? "L" : "R";
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 1.2, -1.72, 0);
    shoulder.add(joint(0.33));
    const upper = limb(0.27, 0.45);
    upper.position.y = -0.48;
    const elbow = new THREE.Group();
    elbow.position.y = -0.95;
    elbow.add(joint(0.2));
    const fore = limb(0.25, 0.4);
    fore.position.y = -0.42;
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.32, 32, 24), shellDark);
    hand.scale.set(1, 1.1, 0.85);
    hand.position.y = -0.86;
    elbow.add(fore, hand);
    shoulder.add(upper, elbow);
    model.add(shoulder);

    const hip = new THREE.Group();
    hip.position.set(side * 0.5, -3.45, 0);
    hip.add(joint(0.34));
    const thigh = limb(0.32, 0.45);
    thigh.position.y = -0.5;
    const knee = new THREE.Group();
    knee.position.y = -1.02;
    knee.add(joint(0.23));
    const shin = limb(0.3, 0.45);
    shin.position.y = -0.5;
    const foot = new THREE.Mesh(new THREE.CapsuleGeometry(0.28, 0.36, 10, 28), brass);
    foot.rotation.x = Math.PI / 2;
    foot.position.set(0, -1.05, 0.16);
    knee.add(shin, foot);
    hip.add(thigh, knee);
    model.add(hip);

    Object.assign(joints, { [`arm${key}`]: shoulder, [`elbow${key}`]: elbow, [`leg${key}`]: hip, [`knee${key}`]: knee });
  });

  const core = new THREE.Group();
  core.position.set(0, -2.15, 0.7);
  core.rotation.x = -0.15;
  // Gold shield badge on the chest, as worn by the artwork robots.
  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(0, 0.36);
  shieldShape.quadraticCurveTo(0.18, 0.3, 0.3, 0.32);
  shieldShape.lineTo(0.3, 0.02);
  shieldShape.quadraticCurveTo(0.28, -0.24, 0, -0.38);
  shieldShape.quadraticCurveTo(-0.28, -0.24, -0.3, 0.02);
  shieldShape.lineTo(-0.3, 0.32);
  shieldShape.quadraticCurveTo(-0.18, 0.3, 0, 0.36);
  const coreRing = new THREE.Mesh(
    new THREE.ExtrudeGeometry(shieldShape, { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 24 }),
    gold
  );
  coreRing.position.z = -0.04;
  const coreOrb = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.5, 0.02), new THREE.MeshPhysicalMaterial({ color: 0xa8742a, metalness: 1, roughness: 0.3 }));
  coreOrb.position.z = 0.06;
  const coreHalo = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), haloMat(0xffd28a, 0.0));
  core.add(coreRing, coreOrb, coreHalo);
  core.position.set(0.32, -2.1, 0.66);
  core.rotation.set(-0.12, 0.3, 0);
  model.add(core);

  const orbit = new THREE.Group();
  orbit.visible = false; // the artwork robots have no orbit ring
  orbit.rotation.set(1.18, 0, -0.2);
  const halo = new THREE.Mesh(new THREE.TorusGeometry(2.05, 0.022, 16, 200), iri);
  orbit.add(halo);
  const moons = [0xff6b5b, 0x13b5a6, 0xffa51f].map((c, n) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.075, 24, 16), glowMat(c));
    m.userData.phase = (n / 3) * Math.PI * 2;
    orbit.add(m);
    return m;
  });
  model.add(orbit);

  // The full body is about 7.5 units tall; scale and lift it so it fills the same space the bust did.
  const BODY_SCALE = 0.62;
  const BASE_Y = 1.15;
  model.scale.setScalar(BODY_SCALE);
  model.position.y = BASE_Y;

  // Points the hotspot callouts attach to: left ear, right ear, chest core.
  const anchors = [
    { obj: head, at: new THREE.Vector3(-1.48, 0.02, 0.1) },
    { obj: head, at: new THREE.Vector3(1.48, 0.02, 0.1) },
    { obj: model, at: new THREE.Vector3(0, -2.15, 0.78) }
  ];

  /* Poses: joint angles at time t. Arms and legs hang down; negative x swings them forward,
     z swings them out to the side (negative for the left limb, positive for the right). */
  const S = Math.sin;
  const POSES = {
    idle: (t) => ({ armL: [S(t * 1.1) * 0.08, -0.14], armR: [-S(t * 1.1) * 0.08, 0.14], elbowL: -0.3, elbowR: -0.3, legL: [0, -0.03], legR: [0, 0.03], kneeL: 0, kneeR: 0, lift: S(t * 1.3) * 0.05, lean: 0, twist: 0 }),
    wave: (t) => ({ armL: [0.05, -0.16], armR: [-0.15, 2.65], elbowL: -0.3, elbowR: -0.55 + S(t * 7) * 0.45, legL: [0, -0.04], legR: [0, 0.04], kneeL: 0, kneeR: 0, lift: S(t * 1.3) * 0.05, lean: 0, twist: S(t * 2) * 0.05 }),
    point: (t) => ({ armL: [0.1, -0.18], armR: [-1.5, 0.55 + S(t * 1.5) * 0.05], elbowL: -0.35, elbowR: -0.12, legL: [0.08, -0.08], legR: [-0.12, 0.1], kneeL: 0.05, kneeR: 0, lift: S(t * 1.3) * 0.04, lean: 0.05, twist: -0.2 }),
    walk: (t) => {
      const w = t * 5.2;
      return { armL: [S(w) * 0.55, -0.1], armR: [-S(w) * 0.55, 0.1], elbowL: -0.45, elbowR: -0.45, legL: [-S(w) * 0.55, 0], legR: [S(w) * 0.55, 0], kneeL: Math.max(0, S(w - 1.4)) * 0.9, kneeR: Math.max(0, -S(w - 1.4)) * 0.9, lift: Math.abs(S(w)) * 0.12, lean: 0.06, twist: S(w) * 0.08 };
    },
    jump: (t) => {
      const p = (t % 1.7) / 1.7;
      const air = Math.max(0, S(p * Math.PI * 2));
      const crouch = Math.max(0, -S(p * Math.PI * 2));
      return { armL: [-0.3 * air, -0.3 - 2.2 * air], armR: [-0.3 * air, 0.3 + 2.2 * air], elbowL: -0.4, elbowR: -0.4, legL: [-0.9 * crouch - 0.5 * air, -0.15], legR: [-0.9 * crouch - 0.2 * air, 0.15], kneeL: 1.5 * crouch + 0.9 * air, kneeR: 1.5 * crouch + 0.5 * air, lift: air * 0.9 - crouch * 0.35, lean: -0.1 * air, twist: 0 };
    },
    kick: (t) => {
      const k = (S(t * 2.4) + 1) / 2;
      return { armL: [-0.4, -1.2 - k * 0.3], armR: [0.5, 1.2 + k * 0.3], elbowL: -0.3, elbowR: -0.3, legL: [0.15, -0.05], legR: [-0.4 - k * 1.1, 0.15], kneeL: 0.15, kneeR: 0.9 - k * 0.85, lift: k * 0.08, lean: 0.12 + k * 0.1, twist: 0.25 };
    },
    think: (t) => ({ armL: [-0.55, -0.1], armR: [-1.95, 0.25], elbowL: -1.4, elbowR: -2.1 + S(t * 1.4) * 0.05, legL: [0, -0.05], legR: [0.05, 0.04], kneeL: 0, kneeR: 0.05, lift: S(t * 1.1) * 0.03, lean: -0.04, twist: 0.1 }),
    cheer: (t) => {
      const b = Math.abs(S(t * 3.4));
      return { armL: [0, -2.5 - b * 0.2], armR: [0, 2.5 + b * 0.2], elbowL: -0.25, elbowR: -0.25, legL: [-0.2 * b, -0.12], legR: [-0.2 * b, 0.12], kneeL: 0.4 * b, kneeR: 0.4 * b, lift: b * 0.3, lean: 0, twist: S(t * 1.7) * 0.15 };
    }
  };
  const lerp = (a, b, k) => a + (b - a) * k;
  const blendPose = (a, b, k) => {
    const out = {};
    for (const key in a) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : lerp(a[key], b[key], k);
    return out;
  };
  function applyPose(p) {
    ["L", "R"].forEach((s) => {
      joints[`arm${s}`].rotation.set(p[`arm${s}`][0], 0, p[`arm${s}`][1]);
      joints[`elbow${s}`].rotation.x = p[`elbow${s}`];
      joints[`leg${s}`].rotation.set(p[`leg${s}`][0], 0, p[`leg${s}`][1]);
      joints[`knee${s}`].rotation.x = p[`knee${s}`];
    });
    model.position.y = BASE_Y + p.lift * BODY_SCALE;
    model.rotation.x = p.lean;
    model.rotation.y = p.twist;
  }

  /* Idle life at time t (seconds), in a pose — or easing from one pose to another (mix 0..1).
     Blinks fall at fixed times so a recorded video is repeatable. */
  function animate(t, pose, fromPose, mix) {
    const target = (POSES[pose] || POSES.idle)(t);
    applyPose(fromPose && mix < 1 ? blendPose((POSES[fromPose] || POSES.idle)(t), target, mix) : target);
    orbit.rotation.z = -0.2 + t * 0.35;
    moons.forEach((m) => {
      const a = t * 0.9 + m.userData.phase;
      m.position.set(Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0);
    });
    const pulse = 0.85 + Math.sin(t * 3) * 0.15;
    bulbHalo.scale.setScalar(pulse);
    coreHalo.scale.setScalar(pulse);
    const b = (t % 4.2) / 0.18;
    eyes.scale.y = b < 1 ? (b < 0.5 ? 1 - b * 1.8 : 0.1 + (b - 0.5) * 1.8) : 1;
  }

  // Place the robot at a viewport fraction (x, y) with a scale, keeping it inside narrow screens.
  function place(x, y, s) {
    const viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
    const viewW = viewH * camera.aspect;
    const fit = Math.min(1, Math.max(0.5, camera.aspect / 0.95));
    bot.position.set((x - 0.5) * viewW, (0.5 - y) * viewH, 0);
    bot.scale.setScalar(Math.max(0.0001, s * fit));
  }

  // Screen position in pixels of each anchor, for a canvas of width W and height H.
  const v = new THREE.Vector3();
  function project(W, H) {
    return anchors.map((a) => {
      a.obj.updateWorldMatrix(true, false);
      v.copy(a.at).applyMatrix4(a.obj.matrixWorld).project(camera);
      return { x: ((v.x + 1) / 2) * W, y: ((1 - v.y) / 2) * H };
    });
  }

  // Ease the shell towards a colour (k = 1 jumps straight there).
  const targetColor = new THREE.Color(ROBOT_COLORS.orange);
  function setColor(color, k = 1) {
    targetColor.set(color);
    shell.color.lerp(targetColor, k);
  }

  return { scene, camera, bot, head, animate, place, project, setColor };
}

/* ---------- the page robot ---------- */

const stage = document.getElementById("stage");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function fallback() {
  const hero = document.querySelector(".hero-stick, .page-head, .cs-head");
  if (hero && window.Portfolio) {
    const flat = document.createElement("div");
    flat.className = "flat-bot";
    flat.innerHTML = window.Portfolio.aiSVG();
    hero.append(flat);
  }
  document.documentElement.classList.add("no-webgl");
}

function supportsWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch (e) {
    return false;
  }
}

if (!stage) {
  // nothing to do on this page
} else if (!supportsWebGL()) {
  fallback();
} else {
  build();
}

function build() {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.5 : 2));
  stage.append(renderer.domElement);
  const robot = createRobotScene(renderer);
  const { scene, camera, bot, head } = robot;
  const hots = [...document.querySelectorAll(".hot")];

  /* section keyframes */
  function readKeys() {
    const narrow = window.innerWidth < 900;
    return [...document.querySelectorAll("[data-bot]")].map((el) => {
      const spec = (narrow && el.dataset.botM) || el.dataset.bot;
      const [x, y, s, turn, op, spin] = spec.split(/\s+/).map(Number);
      return { el, x, y, s, turn, op, spin: spin || 0, pose: el.dataset.pose || "idle", color: el.dataset.color || "orange" };
    });
  }
  let keys = readKeys();
  document.addEventListener("rows:drawn", () => (keys = readKeys()));
  window.addEventListener("resize", () => (keys = readKeys()));

  const cur = { x: 0.5, y: 0.5, s: 0, turn: 0, op: 0 };
  let first = true;

  function target() {
    const mid = window.innerHeight * 0.5;
    let k = keys[0];
    let local = 0;
    for (const key of keys) {
      const r = key.el.getBoundingClientRect();
      if (r.top <= mid && r.bottom > mid) {
        k = key;
        local = (mid - r.top) / Math.max(1, r.height);
        break;
      }
      if (r.top > mid) break;
      k = key;
      local = 1;
    }
    if (!k) return { x: 0.5, y: 0.5, s: 0, turn: 0, op: 0, pose: "idle", color: "orange" };
    return { x: k.x, y: k.y, s: k.s, turn: k.turn + k.spin * local, op: k.op, pose: k.pose, color: k.color };
  }
  const pose = { now: "wave", from: null, at: 0 };

  /* pointer */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  /* sizing */
  let W = 1;
  let H = 1;
  function resize() {
    W = window.innerWidth;
    H = window.innerHeight;
    renderer.setSize(W, H, false);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  /* loop */
  const clock = new THREE.Clock();

  function frame() {
    const t = clock.getElapsedTime();
    const goal = target();
    const ease = first ? 1 : 0.075;
    first = false;
    for (const k of ["x", "y", "s", "turn", "op"]) cur[k] += (goal[k] - cur[k]) * ease;

    stage.style.opacity = cur.op.toFixed(3);
    if (cur.op > 0.01) {
      robot.place(cur.x, cur.y, cur.s);
      const hp = window.__hp || 0;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      bot.rotation.y = cur.turn - hp * 0.75;
      head.rotation.y = mouse.x * 0.45;
      head.rotation.x = mouse.y * 0.22;
      if (goal.pose !== pose.now) Object.assign(pose, { from: pose.now, now: goal.pose, at: t });
      robot.animate(reduce ? 0 : t, pose.now, pose.from, Math.min(1, (t - pose.at) / 0.7));
      robot.setColor(ROBOT_COLORS[goal.color] || ROBOT_COLORS.orange, 0.06);

      renderer.render(scene, camera);

      if (hots.length) {
        robot.project(W, H).forEach((p, n) => {
          if (!hots[n]) return;
          hots[n].style.setProperty("--hx", `${p.x}px`);
          hots[n].style.setProperty("--hy", `${p.y}px`);
        });
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.documentElement.classList.add("has-bot");
}
