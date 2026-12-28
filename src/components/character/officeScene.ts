import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';

/*
 * Minimal modern office around the character, built separately from it: oak desk, laptop with
 * a lit code editor, ceramic mug, snake plant, notebook and the chair back. Positioned from the
 * rig's anchors (rig space: seat surface at y = 0, character facing +Z). No brand marks.
 */

export interface OfficeAnchors {
  deskHeight: number;
  keyboard: THREE.Vector3;
  /** Where the character's eyes are while typing; the screen is aimed here. */
  eyes?: THREE.Vector3;
}

export interface Office {
  group: THREE.Group;
  /** Lights that belong to the scene (screen glow), already inside `group`. */
  screenLight: THREE.PointLight;
  dispose: () => void;
}

export function createOffice(anchors: OfficeAnchors): Office {
  const disposables: { dispose: () => void }[] = [];
  const own = <T extends { dispose: () => void }>(x: T) => {
    disposables.push(x);
    return x;
  };
  const group = new THREE.Group();
  group.name = 'Office';

  const mesh = (geometry: THREE.BufferGeometry, material: THREE.Material, parent: THREE.Object3D, position: THREE.Vector3Tuple, opts: { cast?: boolean; receive?: boolean; rotation?: THREE.Vector3Tuple } = {}) => {
    const m = new THREE.Mesh(geometry, material);
    m.position.set(...position);
    if (opts.rotation) m.rotation.set(...opts.rotation);
    m.castShadow = opts.cast ?? true;
    m.receiveShadow = opts.receive ?? true;
    parent.add(m);
    return m;
  };

  const top = anchors.deskHeight;

  /* ---------- Desk: oak top with a thin profile, black steel frame ---------- */
  const oak = own(
    new THREE.MeshPhysicalMaterial({ map: own(woodTexture()), roughness: 0.7, clearcoat: 0.06, clearcoatRoughness: 0.7 })
  );
  const steel = own(new THREE.MeshStandardMaterial({ color: '#1b1c20', metalness: 0.7, roughness: 0.4 }));
  const deskDepth = 0.66;
  const deskWidth = 1.32;
  const deskCenter = new THREE.Vector3(0.12, top - 0.018, anchors.keyboard.z + 0.1);
  mesh(own(new RoundedBoxGeometry(deskWidth, 0.036, deskDepth, 3, 0.008)), oak, group, deskCenter.toArray(), { cast: false });
  for (const sx of [-1, 1])
    for (const sz of [-1, 1]) {
      const x = deskCenter.x + sx * (deskWidth / 2 - 0.05);
      const z = deskCenter.z + sz * (deskDepth / 2 - 0.05);
      mesh(own(new THREE.BoxGeometry(0.03, 0.75, 0.03)), steel, group, [x, top - 0.036 - 0.375, z], { receive: false });
    }

  /* ---------- Laptop: aluminium, opened ~110°, screen toward the character ---------- */
  // Space-grey aluminium: reads as metal without glaring under the key light.
  const alu = own(new THREE.MeshPhysicalMaterial({ color: '#80858e', metalness: 0.8, roughness: 0.42, clearcoat: 0.1 }));
  const laptop = new THREE.Group();
  laptop.name = 'laptop';
  const baseD = 0.215;
  const baseW = 0.31;
  // Keyboard centre sits at the anchor; the base extends toward the character for the palm rest.
  laptop.position.set(anchors.keyboard.x, top, anchors.keyboard.z + 0.02);
  group.add(laptop);
  mesh(own(new RoundedBoxGeometry(baseW, 0.013, baseD, 3, 0.005)), alu, laptop, [0, 0.0065, 0]);
  // Keys and trackpad on the deck
  const keys = own(new THREE.MeshStandardMaterial({ map: own(keyboardTexture()), roughness: 0.7 }));
  mesh(own(new THREE.PlaneGeometry(0.27, 0.1)), keys, laptop, [0, 0.0132, 0.035 - baseD / 2 + 0.11], { rotation: [-Math.PI / 2, 0, Math.PI], cast: false }); // top row toward the hinge
  const pad = own(new THREE.MeshPhysicalMaterial({ color: '#b9bcc2', metalness: 0.6, roughness: 0.25 }));
  mesh(own(new THREE.PlaneGeometry(0.11, 0.065)), pad, laptop, [0, 0.0131, -baseD / 2 + 0.05], { rotation: [-Math.PI / 2, 0, 0], cast: false });
  // Lid hinged at the back edge, leaned back so the screen's centre faces the character's eyes.
  const hinge = new THREE.Group();
  hinge.position.set(0, 0.013, baseD / 2 - 0.004);
  laptop.add(hinge);
  const lidH = 0.215;
  const eyes = anchors.eyes ?? new THREE.Vector3(anchors.keyboard.x, anchors.keyboard.y + 0.48, anchors.keyboard.z - 0.38);
  // Turn the laptop on the desk to face him...
  laptop.rotation.y = Math.atan2(-(eyes.x - laptop.position.x), -(eyes.z - laptop.position.z));
  // ...and solve the lid angle θ (back from vertical) so the screen normal (0, sin θ, −cos θ)
  // points at the eyes; two passes, since the screen centre moves as the lid tilts.
  const hingeWorld = new THREE.Vector3(0, top + 0.013, 0).add(new THREE.Vector3(0, 0, baseD / 2 - 0.004).applyAxisAngle(new THREE.Vector3(0, 1, 0), laptop.rotation.y)).add(new THREE.Vector3(laptop.position.x, 0, laptop.position.z));
  const toEyesFlat = Math.hypot(eyes.x - hingeWorld.x, eyes.z - hingeWorld.z);
  let tilt = 0.3;
  for (let i = 0; i < 2; i++) {
    const centreY = hingeWorld.y + (lidH / 2) * Math.cos(tilt);
    const centreBack = (lidH / 2) * Math.sin(tilt); // screen centre sits further from him as it leans back
    tilt = Math.atan2(eyes.y - centreY, toEyesFlat + centreBack);
  }
  hinge.rotation.x = THREE.MathUtils.clamp(tilt, 0.15, 0.5); // ~100°–119° open
  mesh(own(new RoundedBoxGeometry(baseW, lidH, 0.0065, 3, 0.003)), alu, hinge, [0, lidH / 2, 0]);
  const bezel = own(new THREE.MeshStandardMaterial({ color: '#0b0c0f', roughness: 0.3 }));
  mesh(own(new THREE.PlaneGeometry(baseW - 0.008, lidH - 0.008)), bezel, hinge, [0, lidH / 2, -0.0034], { rotation: [0, Math.PI, 0], cast: false });
  const screenTex = own(screenTexture());
  const screen = own(
    new THREE.MeshStandardMaterial({ color: '#000000', emissive: '#ffffff', emissiveMap: screenTex, emissiveIntensity: 1.15, roughness: 0.2 })
  );
  mesh(own(new THREE.PlaneGeometry(baseW - 0.024, lidH - 0.03)), screen, hinge, [0, lidH / 2 + 0.004, -0.0036], { rotation: [0, Math.PI, 0], cast: false });
  // Soft cool glow from the screen onto the hands and face
  const screenLight = new THREE.PointLight('#a9dcff', 0.5, 0.9, 2);
  screenLight.position.set(0, lidH * 0.55, -0.12);
  hinge.add(screenLight);

  /* ---------- Mug: matte charcoal ceramic, coffee inside ---------- */
  const ceramic = own(new THREE.MeshPhysicalMaterial({ color: '#2b2d33', roughness: 0.45, clearcoat: 0.5, clearcoatRoughness: 0.35 }));
  const mug = new THREE.Group();
  mug.position.set(anchors.keyboard.x + 0.3, top, anchors.keyboard.z - 0.02);
  group.add(mug);
  const mugProfile = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.036, 0),
    new THREE.Vector2(0.039, 0.004),
    new THREE.Vector2(0.041, 0.09),
    new THREE.Vector2(0.037, 0.093),
    new THREE.Vector2(0.036, 0.012),
    new THREE.Vector2(0, 0.012),
  ];
  mesh(own(new THREE.LatheGeometry(mugProfile, 40)), ceramic, mug, [0, 0, 0]);
  mesh(own(new THREE.TorusGeometry(0.023, 0.0055, 10, 24, Math.PI * 1.1)), ceramic, mug, [0.04, 0.048, 0], { rotation: [0, 0, -Math.PI * 0.55] });
  const coffee = own(new THREE.MeshPhysicalMaterial({ color: '#2a170e', roughness: 0.15, clearcoat: 1 }));
  mesh(own(new THREE.CircleGeometry(0.0365, 32)), coffee, mug, [0, 0.078, 0], { rotation: [-Math.PI / 2, 0, 0], cast: false });

  /* ---------- Snake plant in a white pot ---------- */
  const potMat = own(new THREE.MeshPhysicalMaterial({ color: '#eeece7', roughness: 0.5, clearcoat: 0.3 }));
  const soil = own(new THREE.MeshStandardMaterial({ color: '#2a211b', roughness: 1 }));
  const plant = new THREE.Group();
  // On the character's left, behind the mug, inside the framed area.
  plant.position.set(anchors.keyboard.x + 0.27, top, anchors.keyboard.z + 0.2);
  group.add(plant);
  mesh(
    own(new THREE.LatheGeometry([new THREE.Vector2(0, 0), new THREE.Vector2(0.05, 0), new THREE.Vector2(0.058, 0.11), new THREE.Vector2(0.054, 0.112), new THREE.Vector2(0, 0.112)], 36)),
    potMat,
    plant,
    [0, 0, 0]
  );
  mesh(own(new THREE.CircleGeometry(0.052, 24)), soil, plant, [0, 0.106, 0], { rotation: [-Math.PI / 2, 0, 0], cast: false });
  const leafGeo = own(new THREE.SphereGeometry(1, 12, 10));
  const leafMats = ['#3d6b47', '#4b7d52', '#365e3f'].map((c) => own(new THREE.MeshStandardMaterial({ color: c, roughness: 0.6 })));
  let seed = 5;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 9; i++) {
    const a = (i / 9) * Math.PI * 2 + rand() * 0.4;
    const h = 0.15 + rand() * 0.13;
    const leaf = mesh(leafGeo, leafMats[i % 3], plant, [Math.cos(a) * 0.018, 0.1 + h / 2, Math.sin(a) * 0.018]);
    leaf.scale.set(0.014 + rand() * 0.005, h / 2, 0.0035);
    leaf.rotation.set(Math.sin(a) * 0.18, -a, Math.cos(a) * 0.18);
  }

  /* ---------- Notebook and pen ---------- */
  const cover = own(new THREE.MeshStandardMaterial({ color: '#30343c', roughness: 0.8 }));
  const notebook = mesh(own(new RoundedBoxGeometry(0.15, 0.012, 0.21, 2, 0.003)), cover, group, [anchors.keyboard.x - 0.32, top + 0.006, anchors.keyboard.z + 0.04]);
  notebook.rotation.y = 0.18;
  mesh(own(new THREE.CylinderGeometry(0.0035, 0.0035, 0.14, 12)), steel, group, [anchors.keyboard.x - 0.22, top + 0.004, anchors.keyboard.z + 0.04], { rotation: [Math.PI / 2, 0, 0.3] });

  /* ---------- Chair: backrest behind the character ---------- */
  const mesh3 = own(new THREE.MeshStandardMaterial({ color: '#202227', roughness: 0.9 }));
  mesh(own(new RoundedBoxGeometry(0.46, 0.5, 0.06, 4, 0.03)), mesh3, group, [0, 0.36, -0.2], { rotation: [-0.1, 0, 0] });
  mesh(own(new RoundedBoxGeometry(0.5, 0.06, 0.48, 4, 0.025)), mesh3, group, [0, -0.04, 0.06]);

  return {
    group,
    screenLight,
    dispose: () => disposables.forEach((d) => d.dispose()),
  };
}

/* ---------- Procedural textures (no image downloads) ---------- */

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return [c, c.getContext('2d')!] as const;
}

function woodTexture() {
  const [c, ctx] = canvas(1024, 512);
  ctx.fillStyle = '#b48a5e';
  ctx.fillRect(0, 0, 1024, 512);
  let seed = 21;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 140; i++) {
    const y = rand() * 512;
    ctx.strokeStyle = `rgba(${90 + rand() * 40}, ${60 + rand() * 25}, ${35 + rand() * 20}, ${0.08 + rand() * 0.18})`;
    ctx.lineWidth = 1 + rand() * 4;
    ctx.beginPath();
    ctx.moveTo(0, y);
    for (let x = 0; x <= 1024; x += 64) ctx.lineTo(x, y + Math.sin(x / 140 + i) * 6 + (rand() - 0.5) * 3);
    ctx.stroke();
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

function keyboardTexture() {
  const [c, ctx] = canvas(540, 200);
  ctx.fillStyle = '#9fa3aa';
  ctx.fillRect(0, 0, 540, 200);
  const rows = [14, 14, 13, 12, 11];
  rows.forEach((n, r) => {
    const w = (540 - 16) / 14;
    const offset = (14 - n) * w * 0.5 + 8;
    for (let k = 0; k < n; k++) {
      ctx.fillStyle = '#1c1e23';
      const kw = r === 4 && k === Math.floor(n / 2) ? w * 4 : w;
      const x = offset + k * w + (r === 4 && k > Math.floor(n / 2) ? w * 3 : 0);
      if (r === 4 && k > n - 4) continue;
      ctx.beginPath();
      ctx.roundRect(x + 2, 8 + r * 37 + 2, kw - 4, 33, 4);
      ctx.fill();
    }
  });
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function screenTexture() {
  const [c, ctx] = canvas(640, 400);
  ctx.fillStyle = '#0e1116';
  ctx.fillRect(0, 0, 640, 400);
  ctx.fillStyle = '#161b22';
  ctx.fillRect(0, 0, 120, 400); // file tree
  ctx.fillRect(0, 0, 640, 26); // tab bar
  ctx.fillStyle = '#1f6feb';
  ctx.fillRect(130, 22, 90, 4);
  let seed = 8;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < 12; i++) {
    ctx.fillStyle = 'rgba(139,148,158,0.55)';
    ctx.fillRect(14 + (i % 3) * 8, 44 + i * 22, 50 + rand() * 40, 7);
  }
  const palette = ['#22d3ee', '#a78bfa', '#7ee787', '#e3b341', '#8b949e', '#f0f6fc'];
  for (let line = 0; line < 15; line++) {
    let x = 150 + (line % 4 === 0 ? 0 : 24 * (1 + Math.floor(rand() * 2)));
    const y = 48 + line * 22;
    ctx.fillStyle = 'rgba(110,118,129,0.6)';
    ctx.fillRect(132, y, 10, 7); // line numbers
    const tokens = 2 + Math.floor(rand() * 4);
    for (let t = 0; t < tokens; t++) {
      const w = 20 + rand() * 70;
      ctx.fillStyle = palette[Math.floor(rand() * palette.length)];
      ctx.fillRect(x, y, w, 7);
      x += w + 8;
      if (x > 600) break;
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
