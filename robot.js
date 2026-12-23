/* The 3D guide robot that travels with you down every page.
   Each section can carry data-bot="x y scale turn opacity spin":
     x, y   where the robot sits, as a fraction of the viewport (0.5 0.5 = centre)
     scale  1 = full hero size
     turn   base rotation in radians (negative turns it to its left)
     opacity
     spin   extra rotation added as you scroll through that section
   and optionally:
     data-stunt   flip | backflip | spin | cartwheel | hop — played, scrubbed by scroll, as the section arrives
     data-sway    how far the robot swings left and right while it waits there (radians)
     data-bot-at="section"   y is a fraction of the section itself, so the robot moves with it
     data-bot-at="top"       y is in screen-heights below the section's top edge (for very tall sections)
     data-bot-at=".selector" y is a fraction of that element inside the section (say, its heading row)
   The robot eases between the section under the middle of the screen and the next one.

   createRobotScene() is also used by the project promo videos, so they show the same robot. */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

/* ---------- the robot, its lights and camera (shared with the promo videos) ---------- */

// Enamel colours. The guide is turquoise; the promo videos can still tint it with the artwork lacquers.
export const ROBOT_COLORS = {
  orange: 0xd9541a, // burnt-orange map scout
  yellow: 0xe8a312, // mustard warehouse robot
  pink: 0xb8141f, // red order-desk robot
  sky: 0x1c3aa8, // cobalt scheduling robot
  violet: 0x5a2470, // plum procurement courier
  mint: 0x1f8f8a, // turquoise workshop mechanic
  turquoise: 0x18b4b8, // the bright home-page guide
  teal: 0x145f55 // the deeper guide on the other pages
};

// Two finishes, from Vannessa's two guide pictures: bright polished gold, and an older antique brass.
const FINISHES = {
  bright: { enamel: ROBOT_COLORS.turquoise, enamelRough: 0.1, brass: 0xf6c14c, brassRough: 0.14, ivory: 0xf7eedb },
  deep: { enamel: ROBOT_COLORS.teal, enamelRough: 0.2, brass: 0xc0914e, brassRough: 0.3, ivory: 0xeadfc6 }
};

export function createRobotScene(renderer, options = {}) {
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  // Warm desk-lamp key light, a soft window fill and a cool rim, like the lighting in the artwork.
  const key = new THREE.DirectionalLight(0xfff0d8, 1.8);
  key.position.set(3, 5, 6);
  const warm = new THREE.PointLight(0xffb25a, 40, 30);
  warm.position.set(-5, 2.5, 3);
  const cool = new THREE.PointLight(0x9cdcff, 24, 30);
  cool.position.set(5, -1, 3);
  const top = new THREE.PointLight(0xffe0a8, 20, 30);
  top.position.set(0, 5, -2);
  scene.add(key, warm, cool, top);

  /* materials */
  const F = FINISHES[options.finish] || FINISHES.bright;
  const enamel = new THREE.MeshPhysicalMaterial({ color: F.enamel, metalness: 0, roughness: F.enamelRough, clearcoat: 1, clearcoatRoughness: 0.03 });
  const ivory = new THREE.MeshPhysicalMaterial({ color: F.ivory, roughness: 0.28, clearcoat: 1, clearcoatRoughness: 0.06 });
  const brass = new THREE.MeshPhysicalMaterial({ color: F.brass, metalness: 1, roughness: F.brassRough, clearcoat: 0.5, clearcoatRoughness: 0.1 });
  const steel = new THREE.MeshPhysicalMaterial({ color: 0xc4c8ce, metalness: 0.85, roughness: 0.24, clearcoat: 0.4 });
  const dark = new THREE.MeshPhysicalMaterial({ color: 0x1d1e22, metalness: 0.5, roughness: 0.5 });
  const lens = new THREE.MeshPhysicalMaterial({ color: 0x120904, roughness: 0.02, clearcoat: 1, clearcoatRoughness: 0 });
  const iris = new THREE.MeshPhysicalMaterial({ color: 0xb8640e, emissive: 0x6a2e00, emissiveIntensity: 0.7, roughness: 0.25, metalness: 0.3 });
  const amber = new THREE.MeshPhysicalMaterial({ color: 0xffa531, emissive: 0xff7a00, emissiveIntensity: 1, roughness: 0.12, clearcoat: 1 });
  const ink = new THREE.MeshBasicMaterial({ color: 0x1a120c });
  const shine = new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false });

  /* small builders */
  const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
    const m = new THREE.Mesh(geo, mat);
    m.position.set(x, y, z);
    return m;
  };
  const rbox = (w, h, d, r, mat, x, y, z) => mesh(new RoundedBoxGeometry(w, h, d, 5, r), mat, x, y, z);
  const disc = (r, h, mat, x, y, z) => mesh(new THREE.CylinderGeometry(r, r, h, 48), mat, x, y, z);
  const tube = (r1, r2, h, mat, x, y, z) => mesh(new THREE.CylinderGeometry(r1, r2, h, 40), mat, x, y, z);
  const ball = (r, mat, x, y, z) => mesh(new THREE.SphereGeometry(r, 32, 24), mat, x, y, z);
  // A ring lying flat around a limb (axis along y).
  const band = (r, t, mat, y) => {
    const m = mesh(new THREE.TorusGeometry(r, t, 12, 48), mat, 0, y, 0);
    m.rotation.x = Math.PI / 2;
    return m;
  };
  const RIVET = new THREE.SphereGeometry(0.04, 10, 8);
  const rivet = (x, y, z) => mesh(RIVET, brass, x, y, z);

  /* model: bot (placed by the caller) → stunt (turns about the body's centre) → model (posed joints) */
  const BODY_SCALE = 0.58;
  const BASE_Y = 1.13;
  const CENTRE = -2.15; // the middle of the body, in model units
  const bot = new THREE.Group();
  const stunt = new THREE.Group();
  stunt.position.y = BASE_Y + CENTRE * BODY_SCALE;
  const model = new THREE.Group();
  const MODEL_Y = -CENTRE * BODY_SCALE;
  model.position.y = MODEL_Y;
  model.scale.setScalar(BODY_SCALE);
  stunt.add(model);
  bot.add(stunt);
  scene.add(bot);

  /* head: the caller turns `head`; poses nod `face` inside it */
  const head = new THREE.Group();
  const face = new THREE.Group();
  head.add(face);
  model.add(head);

  face.add(rbox(2.6, 2.1, 2.1, 0.6, enamel, 0, 0.05, 0));
  face.add(rbox(2.02, 0.98, 0.5, 0.24, ivory, 0, -0.47, 0.82));
  [-0.85, 0.85].forEach((x) => face.add(rivet(x, -0.2, 1.08), rivet(x, -0.76, 1.08)));

  // Big glass eyes in polished brass bezels, with a ring of rivets.
  const pupils = [];
  [-1, 1].forEach((side) => {
    const eye = new THREE.Group();
    eye.position.set(side * 0.55, 0.22, 1.0);
    const back = disc(0.47, 0.1, brass, 0, 0, -0.04);
    back.rotation.x = Math.PI / 2;
    const bezel = mesh(new THREE.TorusGeometry(0.42, 0.1, 20, 64), brass, 0, 0, 0.06);
    const inner = mesh(new THREE.TorusGeometry(0.33, 0.035, 12, 48), steel, 0, 0, 0.1);
    const ballEye = ball(0.34, iris, 0, 0, 0.02);
    ballEye.scale.z = 0.55;
    const pupil = ball(0.22, lens, 0, 0, 0.12);
    pupil.scale.z = 0.5;
    const glint = ball(0.06, shine, 0.11, 0.12, 0.25);
    const look = new THREE.Group();
    look.add(ballEye, pupil, glint);
    eye.add(back, bezel, inner, look);
    for (let n = 0; n < 8; n++) {
      const a = (n / 8) * Math.PI * 2 + 0.2;
      eye.add(rivet(Math.cos(a) * 0.42, Math.sin(a) * 0.42, 0.17));
    }
    face.add(eye);
    pupils.push(look);
  });

  const smile = mesh(new THREE.TorusGeometry(0.17, 0.03, 8, 32, Math.PI), ink, 0, -0.5, 1.08);
  smile.rotation.z = Math.PI;
  smile.scale.y = 0.7;
  face.add(smile);

  // Brass ear speakers with a dark grille.
  [-1, 1].forEach((side) => {
    const ear = new THREE.Group();
    ear.position.set(side * 1.3, 0.02, 0.05);
    ear.rotation.z = Math.PI / 2;
    ear.add(disc(0.52, 0.16, brass, 0, 0, 0));
    const rim = mesh(new THREE.TorusGeometry(0.42, 0.07, 14, 48), brass, 0, side * -0.12, 0);
    rim.rotation.x = Math.PI / 2;
    ear.add(rim, disc(0.36, 0.12, dark, 0, side * -0.14, 0), disc(0.26, 0.14, steel, 0, side * -0.08, 0));
    face.add(ear);
  });

  // Antenna: brass flange, stem and an amber crystal.
  face.add(disc(0.34, 0.08, brass, 0, 1.12, 0), disc(0.2, 0.12, brass, 0, 1.2, 0), tube(0.045, 0.06, 0.55, brass, 0, 1.5, 0), disc(0.09, 0.06, brass, 0, 1.76, 0));
  const crystal = mesh(new THREE.IcosahedronGeometry(0.18, 1), amber, 0, 1.92, 0);
  crystal.material = amber.clone();
  crystal.material.flatShading = true;
  face.add(crystal);

  // Neck: a steel post wrapped in brass coils.
  model.add(tube(0.26, 0.3, 0.5, steel, 0, -1.25, 0));
  [-1.08, -1.2, -1.32, -1.44].forEach((y) => model.add(band(0.3, 0.045, brass, y)));

  // Torso with a brass hem, the amber chest lamp and two vents.
  const torso = new THREE.Group();
  torso.position.y = -2.25;
  model.add(torso);
  torso.add(rbox(2.0, 1.6, 1.35, 0.46, enamel, 0, 0, 0), rbox(2.06, 0.14, 1.41, 0.07, brass, 0, -0.74, 0));
  const lampRing = mesh(new THREE.TorusGeometry(0.3, 0.07, 14, 48), brass, 0, 0.14, 0.68);
  lampRing.scale.x = 1.4;
  const lamp = ball(0.27, amber, 0, 0.14, 0.66);
  lamp.scale.set(1.35, 0.8, 0.45);
  torso.add(lampRing, lamp);
  [-1, 1].forEach((side) => {
    torso.add(rbox(0.4, 0.32, 0.06, 0.03, brass, side * 0.58, -0.34, 0.66));
    [-0.08, 0, 0.08].forEach((y) => torso.add(rbox(0.3, 0.035, 0.04, 0.012, dark, side * 0.58, -0.34 + y, 0.7)));
  });
  [[-0.8, 0.62], [0.8, 0.62], [-0.8, -0.58], [0.8, -0.58]].forEach(([x, y]) => torso.add(rivet(x, y, 0.66)));

  // Waist and pelvis.
  model.add(tube(0.55, 0.55, 0.36, steel, 0, -3.18, 0), band(0.6, 0.06, brass, -3.04), band(0.6, 0.06, brass, -3.32));
  const pelvis = ball(0.82, enamel, 0, -3.6, 0);
  pelvis.scale.set(1.08, 0.58, 0.86);
  model.add(pelvis);

  /* limbs: each joint is a group, so a pose is just joint angles */
  const joints = {};
  [-1, 1].forEach((side) => {
    const K = side < 0 ? "L" : "R";

    // Arm: shoulder ball and brass cap, enamel upper arm, hinge elbow, enamel forearm with a brass cuff.
    const shoulder = new THREE.Group();
    shoulder.position.set(side * 1.24, -1.72, 0);
    const cap = disc(0.32, 0.12, brass, side * 0.28, 0, 0);
    cap.rotation.z = Math.PI / 2;
    shoulder.add(ball(0.36, steel), cap, tube(0.25, 0.22, 0.72, enamel, 0, -0.56, 0), band(0.255, 0.05, brass, -0.22), band(0.235, 0.05, brass, -0.9));
    const elbow = new THREE.Group();
    elbow.position.y = -1.06;
    const hinge = tube(0.21, 0.21, 0.46, steel);
    hinge.rotation.z = Math.PI / 2;
    const pinA = disc(0.15, 0.06, brass, 0.25, 0, 0);
    const pinB = disc(0.15, 0.06, brass, -0.25, 0, 0);
    pinA.rotation.z = pinB.rotation.z = Math.PI / 2;
    elbow.add(hinge, pinA, pinB, tube(0.22, 0.26, 0.7, enamel, 0, -0.5, 0), tube(0.3, 0.3, 0.17, brass, 0, -0.88, 0));
    const wrist = new THREE.Group();
    wrist.position.y = -1.0;
    wrist.add(ball(0.14, steel));
    const hand = new THREE.Group();
    hand.rotation.y = -side * (Math.PI / 2); // palm faces the body
    hand.add(rbox(0.44, 0.4, 0.2, 0.07, brass, 0, -0.22, 0));
    const fingers = [-0.155, -0.05, 0.055, 0.16].map((x, n) => {
      const f = new THREE.Group();
      f.position.set(x, -0.4, 0);
      const len = n === 0 || n === 3 ? 0.11 : 0.14;
      const tip = new THREE.Group();
      tip.position.y = -len - 0.08;
      tip.add(mesh(new THREE.CapsuleGeometry(0.046, len * 0.8, 6, 12), brass, 0, -len * 0.5, 0));
      f.add(mesh(new THREE.CapsuleGeometry(0.052, len, 6, 12), brass, 0, -len * 0.5 - 0.02, 0), mesh(new THREE.TorusGeometry(0.05, 0.016, 8, 20), dark, 0, -len - 0.06, 0), tip);
      f.children[1].rotation.x = Math.PI / 2;
      hand.add(f);
      return { f, tip };
    });
    const thumb = new THREE.Group();
    thumb.position.set(side * 0.2, -0.12, 0.06);
    const thumbTip = new THREE.Group();
    thumbTip.position.y = -0.17;
    thumbTip.add(mesh(new THREE.CapsuleGeometry(0.048, 0.08, 6, 12), brass, 0, -0.07, 0));
    thumb.add(mesh(new THREE.CapsuleGeometry(0.055, 0.1, 6, 12), brass, 0, -0.08, 0), thumbTip);
    hand.add(thumb);
    wrist.add(hand);
    elbow.add(wrist);
    shoulder.add(elbow);
    model.add(shoulder);

    // Leg: steel hip and thigh, hinge knee, enamel shin with a vent, brass ankle and an ivory boot.
    const hip = new THREE.Group();
    hip.position.set(side * 0.5, -3.72, 0);
    hip.add(ball(0.3, steel), tube(0.22, 0.22, 0.78, steel, 0, -0.5, 0), band(0.24, 0.05, brass, -0.16));
    const knee = new THREE.Group();
    knee.position.y = -1.0;
    const kh = tube(0.24, 0.24, 0.5, steel);
    kh.rotation.z = Math.PI / 2;
    const kA = disc(0.19, 0.07, brass, 0.27, 0, 0);
    const kB = disc(0.19, 0.07, brass, -0.27, 0, 0);
    kA.rotation.z = kB.rotation.z = Math.PI / 2;
    knee.add(kh, kA, kB, tube(0.31, 0.27, 0.86, enamel, 0, -0.56, 0), band(0.3, 0.05, brass, -0.16), band(0.28, 0.05, brass, -0.98));
    knee.add(rbox(0.26, 0.2, 0.05, 0.02, brass, 0, -0.62, 0.29));
    const ankle = new THREE.Group();
    ankle.position.y = -1.1;
    ankle.add(tube(0.25, 0.27, 0.14, brass, 0, -0.04, 0), rbox(0.64, 0.38, 0.98, 0.18, ivory, 0, -0.3, 0.16), rbox(0.68, 0.1, 1.02, 0.04, dark, 0, -0.5, 0.16));
    knee.add(ankle);
    hip.add(knee);
    model.add(hip);

    Object.assign(joints, { [`arm${K}`]: shoulder, [`elbow${K}`]: elbow, [`wrist${K}`]: wrist, [`fingers${K}`]: fingers, [`thumb${K}`]: thumb, [`leg${K}`]: hip, [`knee${K}`]: knee, [`ankle${K}`]: ankle });
  });

  // A soft contact shadow under the feet (it stays on the ground while the body jumps and flips).
  const sc = document.createElement("canvas");
  sc.width = sc.height = 128;
  const g = sc.getContext("2d");
  const grad = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  grad.addColorStop(0, "rgba(40,24,8,0.55)");
  grad.addColorStop(1, "rgba(40,24,8,0)");
  g.fillStyle = grad;
  g.fillRect(0, 0, 128, 128);
  const shadowTex = new THREE.CanvasTexture(sc);
  const shadow = mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false, toneMapped: false }), 0, BASE_Y - 6.42 * BODY_SCALE, 0);
  shadow.scale.set(2.4, 0.42, 1);
  shadow.renderOrder = -1;
  bot.add(shadow);

  // Points the hotspot callouts attach to: left ear, right ear, chest lamp.
  const anchors = [
    { obj: face, at: new THREE.Vector3(-1.6, 0.02, 0.1) },
    { obj: face, at: new THREE.Vector3(1.6, 0.02, 0.1) },
    { obj: torso, at: new THREE.Vector3(0, 0.14, 0.8) }
  ];

  /* Poses: joint angles at time t. Arms and legs hang down; negative x swings them forward,
     z swings them out to the side (negative for the left limb, positive for the right).
     curl closes the fingers (0 open, 1 fist); point keeps the index finger straight; thumb lifts the thumb. */
  const S = Math.sin;
  const REST = { armL: [0, -0.14], armR: [0, 0.14], elbowL: -0.3, elbowR: -0.3, legL: [0, -0.03], legR: [0, 0.03], kneeL: 0, kneeR: 0, lift: 0, lean: 0, twist: 0, curlL: 0.35, curlR: 0.35, pointL: 0, pointR: 0, thumbL: 0, thumbR: 0, nod: 0 };
  const breathe = (t) => S(t * 1.3) * 0.04;
  const POSES = {
    idle: (t) => ({ armL: [S(t * 1.1) * 0.06, -0.16], armR: [-S(t * 1.1) * 0.06, 0.16], lift: breathe(t) }),
    wave: (t) => ({ armL: [0.05, -0.16], armR: [-0.15, 2.65], elbowR: -0.55 + S(t * 7) * 0.45, curlR: 0.05, lift: breathe(t), twist: S(t * 2) * 0.05, nod: S(t * 2) * 0.04 }),
    point: (t) => ({ armL: [0.1, -0.18], armR: [-1.45, 0.4 + S(t * 1.5) * 0.04], elbowL: -0.35, elbowR: -0.1, curlR: 1, pointR: 1, legL: [0.08, -0.08], legR: [-0.12, 0.1], kneeL: 0.05, lift: breathe(t), lean: 0.05, twist: -0.15 }),
    // Points one way along the carousel, then the other, index finger out: "there's more both ways".
    pointSide: (t) => {
      const a = Math.max(-1, Math.min(1, S(t * 1.05) * 1.6));
      const r = Math.max(0, a);
      const l = Math.max(0, -a);
      return { armL: [-0.3 * l, -0.16 - l * 1.28], armR: [-0.3 * r, 0.16 + r * 1.28], elbowL: -0.3 + l * 0.22, elbowR: -0.3 + r * 0.22, curlL: 0.35 + l * 0.65, curlR: 0.35 + r * 0.65, pointL: l, pointR: r, legL: [0.05, -0.08], legR: [-0.05, 0.08], lift: breathe(t), twist: (r - l) * 0.18, nod: 0.05 };
    },
    // Open palms, like the guide in the pictures: "here it is".
    present: (t) => ({ armL: [-0.45, -0.75], armR: [-0.45, 0.75], elbowL: -0.85, elbowR: -0.85, curlL: 0.08, curlR: 0.08, legL: [0, -0.07], legR: [0, 0.07], lift: breathe(t), nod: S(t * 0.9) * 0.05 }),
    thumbs: (t) => ({ armL: [0.05, -0.18], armR: [-0.95, 0.3], elbowR: -1.35, curlR: 1, thumbR: 1, lift: breathe(t) + Math.max(0, S(t * 3)) * 0.06, twist: -0.1 }),
    salute: (t) => ({ armL: [0.05, -0.16], armR: [-1.0, 1.35], elbowR: -2.25, curlR: 0, lift: breathe(t), nod: 0.08 + S(t * 1.2) * 0.03 }),
    walk: (t) => {
      const w = t * 5.2;
      return { armL: [S(w) * 0.5, -0.1], armR: [-S(w) * 0.5, 0.1], elbowL: -0.45, elbowR: -0.45, legL: [-S(w) * 0.5, 0], legR: [S(w) * 0.5, 0], kneeL: Math.max(0, S(w - 1.4)) * 0.9, kneeR: Math.max(0, -S(w - 1.4)) * 0.9, lift: Math.abs(S(w)) * 0.1, lean: 0.06, twist: S(w) * 0.08 };
    },
    jump: (t) => {
      const p = (t % 1.7) / 1.7;
      const air = Math.max(0, S(p * Math.PI * 2));
      const crouch = Math.max(0, -S(p * Math.PI * 2));
      return { armL: [-0.3 * air, -0.3 - 2.2 * air], armR: [-0.3 * air, 0.3 + 2.2 * air], elbowL: -0.4, elbowR: -0.4, legL: [-0.9 * crouch - 0.5 * air, -0.15], legR: [-0.9 * crouch - 0.2 * air, 0.15], kneeL: 1.5 * crouch + 0.9 * air, kneeR: 1.5 * crouch + 0.5 * air, lift: air * 0.9 - crouch * 0.35, lean: -0.1 * air };
    },
    kick: (t) => {
      const k = (S(t * 2.4) + 1) / 2;
      return { armL: [-0.4, -1.2 - k * 0.3], armR: [0.5, 1.2 + k * 0.3], legL: [0.15, -0.05], legR: [-0.4 - k * 1.1, 0.15], kneeL: 0.15, kneeR: 0.9 - k * 0.85, lift: k * 0.08, lean: 0.12 + k * 0.1, twist: 0.25 };
    },
    think: (t) => ({ armL: [-0.55, -0.1], armR: [-1.95, 0.25], elbowL: -1.4, elbowR: -2.1 + S(t * 1.4) * 0.05, curlR: 0.8, legR: [0.05, 0.04], kneeR: 0.05, lift: S(t * 1.1) * 0.03, lean: -0.04, twist: 0.1, nod: 0.06 }),
    cheer: (t) => {
      const b = Math.abs(S(t * 3.4));
      return { armL: [0, -2.5 - b * 0.2], armR: [0, 2.5 + b * 0.2], elbowL: -0.25, elbowR: -0.25, curlL: 0.1, curlR: 0.1, legL: [-0.2 * b, -0.12], legR: [-0.2 * b, 0.12], kneeL: 0.4 * b, kneeR: 0.4 * b, lift: b * 0.3, twist: S(t * 1.7) * 0.15 };
    },
    // Stunt shapes, blended in by setStunt(): knees and arms tucked, a deep crouch, and a star for cartwheels.
    tuck: () => ({ armL: [-1.25, -0.35], armR: [-1.25, 0.35], elbowL: -1.7, elbowR: -1.7, curlL: 1, curlR: 1, legL: [-1.95, -0.12], legR: [-1.95, 0.12], kneeL: 2.3, kneeR: 2.3, nod: 0.25 }),
    crouch: () => ({ armL: [0.55, -0.25], armR: [0.55, 0.25], elbowL: -0.5, elbowR: -0.5, legL: [-0.85, -0.06], legR: [-0.85, 0.06], kneeL: 1.5, kneeR: 1.5, lift: -0.55, lean: 0.25 }),
    star: () => ({ armL: [0, -2.6], armR: [0, 2.6], elbowL: -0.05, elbowR: -0.05, curlL: 0.05, curlR: 0.05, legL: [0, -0.5], legR: [0, 0.5] })
  };
  const full = (p) => Object.assign({}, REST, p);
  const lerp = (a, b, k) => a + (b - a) * k;
  const blendPose = (a, b, k) => {
    const out = {};
    for (const key in a) out[key] = Array.isArray(a[key]) ? a[key].map((v, i) => lerp(v, b[key][i], k)) : lerp(a[key], b[key], k);
    return out;
  };
  function applyPose(p) {
    ["L", "R"].forEach((s) => {
      const sign = s === "L" ? -1 : 1;
      joints[`arm${s}`].rotation.set(p[`arm${s}`][0], 0, p[`arm${s}`][1]);
      joints[`elbow${s}`].rotation.x = p[`elbow${s}`];
      joints[`leg${s}`].rotation.set(p[`leg${s}`][0], 0, p[`leg${s}`][1]);
      joints[`knee${s}`].rotation.x = p[`knee${s}`];
      // Keep the feet flat: the ankle undoes what the hip and knee did.
      joints[`ankle${s}`].rotation.x = -(p[`leg${s}`][0] + p[`knee${s}`]) * 0.85;
      const curl = p[`curl${s}`];
      joints[`fingers${s}`].forEach(({ f, tip }, n) => {
        // The index finger is the one beside the thumb (front of the hand).
        const c = n === (s === "L" ? 0 : 3) ? curl * (1 - p[`point${s}`]) : curl;
        f.rotation.x = -c * 1.35;
        tip.rotation.x = -c * 1.5;
      });
      const th = joints[`thumb${s}`];
      th.rotation.set(-curl * 0.6 * (1 - p[`thumb${s}`]), 0, sign * (0.35 + curl * 0.4) - sign * p[`thumb${s}`] * 1.2);
    });
    model.position.y = MODEL_Y + p.lift * BODY_SCALE;
    model.rotation.x = p.lean;
    model.rotation.y = p.twist;
    face.rotation.x = p.nod;
  }

  /* Stunts, set by the page from scroll progress: rotations about the body's centre (radians),
     how far into the tuck / crouch / star shape, and a hop in body units. All zero by default. */
  const stuntState = { x: 0, y: 0, z: 0, tuck: 0, crouch: 0, star: 0, hop: 0 };
  function setStunt(s) {
    Object.assign(stuntState, { x: 0, y: 0, z: 0, tuck: 0, crouch: 0, star: 0, hop: 0 }, s);
  }

  /* Idle life at time t (seconds), in a pose — or easing from one pose to another (mix 0..1).
     Blinks fall at fixed times so a recorded video is repeatable. */
  function animate(t, pose, fromPose, mix) {
    let p = full((POSES[pose] || POSES.idle)(t));
    if (fromPose && mix < 1) p = blendPose(full((POSES[fromPose] || POSES.idle)(t)), p, mix);
    const st = stuntState;
    if (st.crouch > 0) p = blendPose(p, full(POSES.crouch(t)), st.crouch);
    if (st.star > 0) p = blendPose(p, full(POSES.star(t)), st.star);
    if (st.tuck > 0) p = blendPose(p, full(POSES.tuck(t)), st.tuck);
    applyPose(p);
    stunt.rotation.set(st.x, st.y, st.z);
    stunt.position.y = BASE_Y + CENTRE * BODY_SCALE + st.hop * BODY_SCALE;
    shadow.material.opacity = Math.max(0, 1 - st.hop * 0.5);
    shadow.rotation.y = -bot.rotation.y; // stays a flat oval on the floor whichever way the robot faces
    const glow = 0.85 + Math.sin(t * 2.4) * 0.25;
    amber.emissiveIntensity = glow;
    crystal.material.emissiveIntensity = glow;
    const b = (t % 4.2) / 0.18;
    const open = b < 1 ? (b < 0.5 ? 1 - b * 1.8 : 0.1 + (b - 0.5) * 1.8) : 1;
    pupils.forEach((l) => (l.scale.y = open));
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

  // The robot's on-screen box in pixels, for the page's click target.
  const box = new THREE.Box3();
  const corners = [...Array(8)].map(() => new THREE.Vector3());
  function bounds(W, H) {
    stunt.updateWorldMatrix(true, true);
    box.setFromObject(stunt);
    if (box.isEmpty()) return null;
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    corners.forEach((c, n) => {
      c.set(n & 1 ? box.max.x : box.min.x, n & 2 ? box.max.y : box.min.y, n & 4 ? box.max.z : box.min.z).project(camera);
      const px = ((c.x + 1) / 2) * W;
      const py = ((1 - c.y) / 2) * H;
      x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
    });
    return { x: x0, y: y0, w: x1 - x0, h: y1 - y0 };
  }

  // Ease the enamel towards a colour (k = 1 jumps straight there). The promo videos use this.
  const targetColor = new THREE.Color();
  function setColor(color, k = 1) {
    targetColor.set(color);
    enamel.color.lerp(targetColor, k);
  }

  function dispose() {
    scene.traverse((o) => {
      if (o.geometry) o.geometry.dispose();
    });
    [enamel, ivory, brass, steel, dark, lens, iris, amber, crystal.material, ink, shine, shadow.material].forEach((m) => m.dispose());
    shadowTex.dispose();
    if (scene.environment) scene.environment.dispose();
  }

  return { scene, camera, bot, head, animate, place, project, bounds, setColor, setStunt, dispose };
}

/* ---------- the page robot ---------- */

const stage = document.getElementById("stage");
const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const home = document.body.dataset.page === "home";

// A still picture of the guide where the 3D one can't run (no WebGL, or the graphics context was lost).
function fallback() {
  document.documentElement.classList.add("no-webgl");
  if (stage) stage.innerHTML = "";
  const hero = document.querySelector(".hero-stick, .page-head, .cs-head");
  if (!hero || hero.querySelector(".flat-bot")) return;
  const img = document.createElement("img");
  img.className = "flat-bot";
  img.src = home ? "robot-bright.png" : "robot-deep.png";
  img.alt = "";
  hero.append(img);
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
  const clamp = (v, lo, hi) => Math.min(hi, Math.max(lo, v));
  const smooth = (x) => x * x * (3 - 2 * x);
  const lerp = (a, b, k) => a + (b - a) * k;

  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, window.innerWidth < 700 ? 1.5 : 1.75));
  stage.append(renderer.domElement);
  const robot = createRobotScene(renderer, { finish: home ? "bright" : "deep" });
  const { scene, camera, bot, head } = robot;
  const hots = [...document.querySelectorAll(".hot")];

  let running = true;
  renderer.domElement.addEventListener("webglcontextlost", (e) => {
    e.preventDefault();
    running = false;
    robot.dispose();
    fallback();
  });

  /* section keyframes */
  function readKeys() {
    const narrow = window.innerWidth < 900;
    return [...document.querySelectorAll("[data-bot]")].map((el) => {
      const spec = (narrow && el.dataset.botM) || el.dataset.bot;
      const [x, y, s, turn, op, spin] = spec.split(/\s+/).map(Number);
      return { el, x, y, s, turn, op, spin: spin || 0, pose: el.dataset.pose || "idle", stunt: reduce ? "" : el.dataset.stunt || "", sway: reduce ? 0 : Number(el.dataset.sway || 0), at: el.dataset.botAt || "", anchor: /^[.#]/.test(el.dataset.botAt || "") ? el.querySelector(el.dataset.botAt) : null };
    });
  }
  let keys = readKeys();
  document.addEventListener("rows:drawn", () => (keys = readKeys()));
  window.addEventListener("resize", () => (keys = readKeys()));

  // Where a section wants the robot right now (x, y as viewport fractions).
  // data-bot-at="section": y is a fraction of the section; "top": y is screen-heights below the section's top edge.
  function spot(k, r, vh) {
    if (k.at === "section") return { x: k.x, y: (r.top + k.y * r.height) / vh };
    if (k.at === "top") return { x: k.x, y: r.top / vh + k.y };
    if (k.anchor) {
      const ar = k.anchor.getBoundingClientRect();
      return { x: k.x, y: (ar.top + k.y * ar.height) / vh };
    }
    return { x: k.x, y: k.y };
  }

  /* Stunts, as a function of how far the next section has come in (e: 0 → 1).
     Crouch, push off, tuck and turn about the body's centre, open out, land with a small settle. */
  const bell = (e, a, b) => (e <= a || e >= b ? 0 : Math.sin(((e - a) / (b - a)) * Math.PI));
  function stuntAt(kind, e) {
    if (!kind || e <= 0 || e >= 1) return {};
    const turn = smooth(clamp((e - 0.18) / 0.64, 0, 1)) * Math.PI * 2;
    const crouch = bell(e, 0, 0.2) * 0.9 + bell(e, 0.8, 1) * 0.8;
    const air = bell(e, 0.14, 0.86);
    switch (kind) {
      case "flip": return { x: turn, tuck: clamp(air * 1.6, 0, 1), crouch, hop: air * 1.9 };
      case "backflip": return { x: -turn, tuck: clamp(air * 1.6, 0, 1), crouch, hop: air * 1.9 };
      case "cartwheel": return { z: -turn, star: clamp(air * 1.8, 0, 1), crouch, hop: air * 1.2 };
      case "spin": return { y: turn, crouch: crouch * 0.6, hop: air * 0.7, star: clamp(air * 1.2, 0, 0.5) };
      case "hop": return { crouch, hop: air * 1.1 };
      default: return {};
    }
  }

  // Once the page loads at the top, the guide drops in with a somersault and lands.
  const intro = !reduce && home && window.scrollY < 40 ? { len: 1.7 } : null;

  function target(t) {
    const vh = window.innerHeight;
    const mid = vh * 0.5;
    let i = -1;
    for (let n = 0; n < keys.length; n++) {
      if (keys[n].el.getBoundingClientRect().top <= mid) i = n;
      else break;
    }
    if (i < 0) i = 0;
    const k = keys[i];
    if (!k) return null;
    const r = k.el.getBoundingClientRect();
    const local = clamp((mid - r.top) / Math.max(1, r.height), 0, 1);
    const a = spot(k, r, vh);
    let goal = { x: a.x, y: a.y, s: k.s, turn: k.turn + k.spin * local + Math.sin(t * 0.7) * k.sway, op: k.op, pose: k.pose, stunt: {}, pair: i, e: 0 };
    const next = keys[i + 1];
    if (next) {
      const nr = next.el.getBoundingClientRect();
      const e = clamp((vh * 0.95 - nr.top) / (vh * 0.45), 0, 1);
      if (e > 0) {
        const b = spot(next, nr, vh);
        const m = smooth(e);
        goal = {
          x: lerp(goal.x, b.x, m), y: lerp(goal.y, b.y, m), s: lerp(goal.s, next.s, m), turn: lerp(goal.turn, next.turn, m), op: lerp(goal.op, next.op, m),
          pose: e < 0.5 ? k.pose : next.pose, stuntKind: next.stunt, pair: i, e
        };
      }
    }
    return goal;
  }

  const cur = { x: 0.5, y: 0.5, s: 0, turn: 0, op: 0, e: 0, pair: -1 };
  let first = true;
  const pose = { now: "wave", from: null, at: 0 };
  let workShown = -1;
  let workTurn = 0;
  let heroTurn = 0;

  /* pointer: the head follows it gently */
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
  window.addEventListener("orientationchange", resize);
  resize();

  /* A real link around the robot (outside the hidden canvas): it names where it goes. */
  const btn = document.createElement("a");
  btn.className = "bot-btn";
  btn.hidden = true;
  btn.innerHTML = '<span class="bot-say"></span>';
  document.body.append(btn);
  const say = btn.querySelector(".bot-say");
  const status = document.createElement("p");
  status.className = "sr-only";
  status.setAttribute("aria-live", "polite");
  document.body.append(status);
  let btnFor = "";
  function setLink(href, label) {
    if (btnFor === href + label) return;
    btnFor = href + label;
    btn.href = href;
    btn.setAttribute("aria-label", label);
    say.textContent = label;
  }
  btn.addEventListener("click", () => {
    Object.assign(pose, { from: pose.now, now: "point", at: clock.getElapsedTime(), hold: clock.getElapsedTime() + 0.9 });
    status.textContent = btn.getAttribute("aria-label");
  });
  function linkFor(section) {
    const id = section && section.id;
    if (id === "picks") {
      const card = document.querySelector(".art-card.bot-pick");
      if (card) return [card.getAttribute("href"), `Open ${card.getAttribute("aria-label")}`];
    }
    if (id === "work") {
      const cap = document.querySelector(".cap.on .more");
      const title = document.querySelector(".cap.on h3");
      if (cap && title) return [cap.getAttribute("href"), `Open ${title.firstChild.textContent.replace(/\.$/, "")}`];
    }
    if (home && id === "hero") return ["#picks", "See the projects"];
    return [home ? "#library" : "index.html#library", "See all projects"];
  }

  /* loop: one requestAnimationFrame, damped by elapsed time */
  const clock = new THREE.Clock();
  let last = 0;
  let frameNo = 0;

  function frame() {
    if (!running) return;
    requestAnimationFrame(frame);
    if (document.hidden) return;
    const t = clock.getElapsedTime();
    const dt = Math.min(0.1, t - last);
    last = t;
    const goal = target(t);
    if (!goal) return;

    // Quick jumps (a fast scroll or a link to #work) settle straight away instead of replaying stunts.
    if (goal.pair !== cur.pair || Math.abs(goal.e - cur.e) > 0.5) cur.e = goal.e;
    else cur.e += (goal.e - cur.e) * (1 - Math.exp(-dt * 14));
    cur.pair = goal.pair;
    const ease = first || reduce ? 1 : 1 - Math.exp(-dt * 6);
    first = false;
    for (const k of ["x", "y", "s", "turn", "op"]) cur[k] += (goal[k] - cur[k]) * ease;

    // The intro drop: falls in from above with one forward somersault, then lands.
    let introY = 0;
    let st = stuntAt(goal.stuntKind, cur.e);
    if (intro && t < intro.len) {
      const p = t / intro.len;
      introY = -(1 - smooth(clamp(p / 0.8, 0, 1))) * 0.75;
      st = { x: smooth(clamp((p - 0.05) / 0.7, 0, 1)) * Math.PI * 2, tuck: bell(p, 0.02, 0.78), crouch: bell(p, 0.76, 1) * 0.8 };
    }
    robot.setStunt(st);

    stage.style.opacity = cur.op.toFixed(3);
    if (cur.op <= 0.01) {
      btn.hidden = true;
      return;
    }
    robot.place(cur.x, cur.y + introY, cur.s);
    const hp = window.__hp || 0;
    mouse.x += (mouse.tx - mouse.x) * (1 - Math.exp(-dt * 4));
    mouse.y += (mouse.ty - mouse.y) * (1 - Math.exp(-dt * 4));

    // In Selected work it turns toward whichever project is showing, and points again when that changes.
    const section = keys[goal.pair] && keys[goal.pair].el;
    let poseName = goal.pose;
    if (section && section.id === "hero" && hp > 0.22) poseName = "present";
    if (section && section.id === "work" && goal.e === 0) {
      const w = window.__workActive || 0;
      if (w !== workShown) {
        workShown = w;
        Object.assign(pose, { from: pose.now, now: "idle", at: t, hold: t + 0.35 });
      }
      workTurn += ((w % 2 ? 0.35 : -0.2) - workTurn) * (1 - Math.exp(-dt * 5));
    } else workTurn *= 1 - (1 - Math.exp(-dt * 5));
    // The carousel nudges the guide to look the way it is being dragged.
    const drag = window.__stripDir || 0;

    // The hero turns the robot as its callouts appear; that turn belongs to the hero only.
    heroTurn += ((section && section.id === "hero" ? hp * 0.75 : 0) - heroTurn) * (1 - Math.exp(-dt * 5));
    bot.rotation.y = cur.turn - heroTurn + workTurn + drag * 0.5;
    head.rotation.y = mouse.x * 0.45;
    head.rotation.x = mouse.y * 0.22;
    if (intro && t < intro.len + 0.1) poseName = "idle";
    if (!(pose.hold && t < pose.hold) && poseName !== pose.now) Object.assign(pose, { from: pose.now, now: poseName, at: t, hold: 0 });
    robot.animate(reduce ? 0 : t, pose.now, pose.from, Math.min(1, (t - pose.at) / 0.6));

    renderer.render(scene, camera);

    if (hots.length) {
      robot.project(W, H).forEach((p, n) => {
        if (!hots[n]) return;
        hots[n].style.setProperty("--hx", `${p.x}px`);
        hots[n].style.setProperty("--hy", `${p.y}px`);
      });
    }

    // The click target follows the robot's body; it hides while the robot is faint, small or mid-stunt.
    if (frameNo++ % 3 === 0) {
      const b = robot.bounds(W, H);
      const show = b && cur.op > 0.6 && goal.e < 0.05 && b.w > 40 && b.y < H && b.y + b.h > 0 && W >= 700;
      btn.hidden = !show;
      if (show) {
        const [href, label] = linkFor(section);
        setLink(href, label);
        // The box is trimmed to the body so it doesn't cover nearby links.
        btn.style.transform = `translate(${(b.x + b.w * 0.2).toFixed(0)}px, ${(b.y + b.h * 0.08).toFixed(0)}px)`;
        btn.style.width = `${(b.w * 0.6).toFixed(0)}px`;
        btn.style.height = `${(b.h * 0.84).toFixed(0)}px`;
      }
    }
  }
  requestAnimationFrame(frame);
  document.documentElement.classList.add("has-bot");
}
