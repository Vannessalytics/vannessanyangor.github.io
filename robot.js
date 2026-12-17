/* The 3D AI robot that travels with you down every page.
   Each section can carry data-bot="x y scale turn opacity spin":
     x, y   where the robot sits, as a fraction of the viewport (0.5 0.5 = centre)
     scale  1 = full hero size
     turn   base rotation in radians (negative turns it to its left)
     opacity
     spin   extra rotation added as you scroll through that section
   The robot eases between the section under the middle of the screen and the next one. */

import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";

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
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  stage.append(renderer.domElement);

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  const key = new THREE.DirectionalLight(0xffffff, 1.4);
  key.position.set(3, 5, 6);
  const coral = new THREE.PointLight(0xff5fa2, 40, 30);
  coral.position.set(-5, 1.5, 3);
  const sky = new THREE.PointLight(0x47b6ff, 40, 30);
  sky.position.set(5, -1, 3);
  const sun = new THREE.PointLight(0xffc24a, 18, 30);
  sun.position.set(0, 5, -2);
  scene.add(key, coral, sky, sun);

  /* ---------- materials ---------- */
  const shell = new THREE.MeshPhysicalMaterial({ color: 0xf7f7fa, roughness: 0.3, clearcoat: 1, clearcoatRoughness: 0.08 });
  const shellDark = new THREE.MeshPhysicalMaterial({ color: 0xd9dbe4, roughness: 0.45, clearcoat: 0.6 });
  const visorMat = new THREE.MeshPhysicalMaterial({ color: 0x0a0c1c, roughness: 0.1, metalness: 0.5, clearcoat: 1, clearcoatRoughness: 0.02 });
  const iri = new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 1, roughness: 0.15, iridescence: 1, iridescenceIOR: 1.7, iridescenceThicknessRange: [180, 900] });
  const glowMat = (c) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false });
  const haloMat = (c, o) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false });

  /* ---------- model ---------- */
  const bot = new THREE.Group(); // positioned per section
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
  head.add(visor);

  const eyes = new THREE.Group();
  head.add(eyes);
  [-1, 1].forEach((side) => {
    const eye = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.16, 8, 20), glowMat(0x8ff8ff));
    eye.position.set(side * 0.36, 0.04, 1.075);
    eye.rotation.y = side * 0.32;
    const halo = new THREE.Mesh(new THREE.CapsuleGeometry(0.17, 0.2, 8, 20), haloMat(0x41d9ff, 0.28));
    halo.position.copy(eye.position);
    halo.position.z -= 0.02;
    eyes.add(eye, halo);
  });

  const smile = new THREE.Mesh(new THREE.TorusGeometry(0.15, 0.024, 10, 40, Math.PI), glowMat(0x8ff5c9));
  smile.rotation.z = Math.PI;
  smile.position.set(0, -0.24, 1.06);
  head.add(smile);

  const ears = [];
  [
    [-1, 0xff5fa2],
    [1, 0x7c6cff]
  ].forEach(([side, color]) => {
    const pod = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.24, 56), shellDark);
    pod.rotation.z = Math.PI / 2;
    pod.position.set(side * 1.27, 0.02, 0);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.045, 16, 56), glowMat(color));
    ring.rotation.y = Math.PI / 2;
    ring.position.set(side * 1.4, 0.02, 0);
    const ringHalo = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.12, 16, 56), haloMat(color, 0.22));
    ringHalo.rotation.copy(ring.rotation);
    ringHalo.position.copy(ring.position);
    head.add(pod, ring, ringHalo);
    ears.push(ring);
  });

  const stalk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.05, 0.5, 16), shellDark);
  stalk.position.y = 1.27;
  const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.12, 32, 24), glowMat(0xff7a59));
  bulb.position.y = 1.56;
  const bulbHalo = new THREE.Mesh(new THREE.SphereGeometry(0.26, 32, 24), haloMat(0xff7a59, 0.25));
  bulbHalo.position.y = 1.56;
  head.add(stalk, bulb, bulbHalo);

  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.5, 0.36, 40), shellDark);
  neck.position.y = -1.22;
  model.add(neck);

  const chest = new THREE.Mesh(new THREE.SphereGeometry(1.6, 72, 36, 0, Math.PI * 2, 0, Math.PI / 2), shell);
  chest.scale.set(1.2, 0.9, 0.9);
  chest.position.y = -2.9;
  model.add(chest);

  const core = new THREE.Group();
  core.position.set(0, -1.98, 1.1);
  core.rotation.x = -0.62;
  const coreRing = new THREE.Mesh(new THREE.TorusGeometry(0.3, 0.05, 16, 64), iri);
  const coreOrb = new THREE.Mesh(new THREE.SphereGeometry(0.17, 32, 24), glowMat(0xb9a8ff));
  const coreHalo = new THREE.Mesh(new THREE.SphereGeometry(0.36, 32, 24), haloMat(0x8c7cff, 0.3));
  core.add(coreRing, coreOrb, coreHalo);
  model.add(core);

  const orbit = new THREE.Group();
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

  /* ---------- hotspot anchors (model space) ---------- */
  const anchors = [
    { obj: head, at: new THREE.Vector3(-1.48, 0.02, 0.1) },
    { obj: head, at: new THREE.Vector3(1.48, 0.02, 0.1) },
    { obj: model, at: new THREE.Vector3(0, -1.98, 1.15) }
  ];
  const hots = [...document.querySelectorAll(".hot")];

  /* ---------- section keyframes ---------- */
  function readKeys() {
    const narrow = window.innerWidth < 900;
    return [...document.querySelectorAll("[data-bot]")].map((el) => {
      const spec = (narrow && el.dataset.botM) || el.dataset.bot;
      const [x, y, s, turn, op, spin] = spec.split(/\s+/).map(Number);
      return { el, x, y, s, turn, op, spin: spin || 0 };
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
    if (!k) return { x: 0.5, y: 0.5, s: 0, turn: 0, op: 0 };
    return { x: k.x, y: k.y, s: k.s, turn: k.turn + k.spin * local, op: k.op };
  }

  /* ---------- pointer ---------- */
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener(
    "pointermove",
    (e) => {
      mouse.tx = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.ty = (e.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  /* ---------- sizing ---------- */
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

  /* ---------- loop ---------- */
  const clock = new THREE.Clock();
  const v = new THREE.Vector3();
  let nextBlink = 2.5;

  function frame() {
    const t = clock.getElapsedTime();
    const goal = target();
    const ease = first ? 1 : 0.075;
    first = false;
    for (const k of ["x", "y", "s", "turn", "op"]) cur[k] += (goal[k] - cur[k]) * ease;

    stage.style.opacity = cur.op.toFixed(3);
    if (cur.op > 0.01) {
      const viewH = 2 * camera.position.z * Math.tan((camera.fov * Math.PI) / 360);
      const viewW = viewH * camera.aspect;
      const fit = Math.min(1, Math.max(0.5, camera.aspect / 0.95));
      bot.position.set((cur.x - 0.5) * viewW, (0.5 - cur.y) * viewH, 0);
      bot.scale.setScalar(Math.max(0.0001, cur.s * fit));

      const hp = window.__hp || 0;
      mouse.x += (mouse.tx - mouse.x) * 0.06;
      mouse.y += (mouse.ty - mouse.y) * 0.06;
      bot.rotation.y = cur.turn - hp * 0.75;
      head.rotation.y = mouse.x * 0.45;
      head.rotation.x = mouse.y * 0.22;

      if (!reduce) {
        model.position.y = 0.55 + Math.sin(t * 1.3) * 0.06;
        orbit.rotation.z = -0.2 + t * 0.35;
        moons.forEach((m) => {
          const a = t * 0.9 + m.userData.phase;
          m.position.set(Math.cos(a) * 2.05, Math.sin(a) * 2.05, 0);
        });
        coreRing.rotation.z = t * 1.4;
        const pulse = 0.85 + Math.sin(t * 3) * 0.15;
        bulbHalo.scale.setScalar(pulse);
        coreHalo.scale.setScalar(pulse);
        ears.forEach((r, n) => (r.rotation.x = t * (n ? -1.6 : 1.6)));
        if (t > nextBlink) {
          const b = Math.min(1, (t - nextBlink) / 0.16);
          eyes.scale.y = b < 0.5 ? 1 - b * 1.8 : 0.1 + (b - 0.5) * 1.8;
          if (b >= 1) {
            eyes.scale.y = 1;
            nextBlink = t + 2.5 + Math.random() * 3;
          }
        }
      }

      renderer.render(scene, camera);

      if (hots.length) {
        anchors.forEach((a, n) => {
          const el = hots[n];
          if (!el) return;
          a.obj.updateWorldMatrix(true, false);
          v.copy(a.at).applyMatrix4(a.obj.matrixWorld).project(camera);
          el.style.setProperty("--hx", `${((v.x + 1) / 2) * W}px`);
          el.style.setProperty("--hy", `${((1 - v.y) / 2) * H}px`);
        });
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  document.documentElement.classList.add("has-bot");
}
