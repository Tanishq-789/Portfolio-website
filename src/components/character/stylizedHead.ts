import * as THREE from 'three';
import { ExtrudeGeometry } from 'three';

/*
 * Sculpted head for the stylized character. One analytic surface defines the face: jaw and
 * chin, cheekbones, brow ridge, eye sockets, nose and lips. The smile is a morph of that
 * surface. Beard, moustache and hair are shells grown from the same surface with tapered
 * edges, so they always sit exactly on the skin. Units: metres, in the head bone's space.
 */

type Own = <T extends { dispose: () => void }>(x: T) => T;

const CENTER = new THREE.Vector3(0, 0.11, 0);
const R = new THREE.Vector3(0.079, 0.108, 0.094); // longer, narrower than an oval

const COLORS = {
  skin: new THREE.Color('#b47a55'),
  lips: new THREE.Color('#9a5a48'),
  hair: '#120e0d',
  beard: '#1f1814',
  gold: '#d8b26a',
  eyeWhite: '#f2eee7',
  iris: '#3a2416',
  teeth: '#f3efe6',
  mouth: '#3b1a16',
};

const smoothstep = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const gauss = (d2: number, s: number) => Math.exp(-d2 / (2 * s * s));

/** Mouth line height (unit-sphere y) across the mouth; the smile lifts the corners. */
const mouthLine = (nx: number, smile: number) => -0.47 + smile * (0.11 * (nx / 0.3) ** 2 - 0.006);

/** Surface point for a unit direction, relative to the head centre. */
function sculpt(nx: number, ny: number, nz: number, smile: number, out: THREE.Vector3) {
  let x = nx * R.x;
  let y = ny * R.y;
  let z = nz * R.z;
  const front = Math.max(0, nz);
  const ax = Math.abs(nx);
  const side = Math.sign(nx) || 1;

  // Boxy, angular structure: in plan view the head is a superellipse that gets squarer
  // toward the jaw (round at the crown, rectangular at the jaw line).
  const h = Math.hypot(nx, nz) || 1;
  const p = 2 + 1.3 * smoothstep(0.35, -0.6, ny);
  const box = Math.min(1.17, (Math.abs(nx / h) ** p + Math.abs(nz / h) ** p) ** (-1 / p));
  x *= box;
  z *= box;

  // Jaw: stays wide back to a defined angle (no oval taper), flat underneath, squared chin.
  const low = smoothstep(-0.1, -0.95, ny);
  x *= 1 - 0.15 * low * (0.25 + 0.75 * front);
  z *= 1 - 0.14 * low * (1 - front);
  const floor = -R.y * 0.9;
  if (y < floor) y = floor + (y - floor) * 0.35;
  z += 0.013 * gauss((ny + 0.8) ** 2, 0.16) * Math.sqrt(gauss(nx * nx, 0.3)) * front; // strong chin
  y -= 0.005 * gauss((ny + 0.85) ** 2, 0.2) * gauss(nx * nx, 0.35) * front;
  x += side * 0.004 * gauss((ny + 0.62) ** 2 + (nz - 0.05) ** 2, 0.16); // jaw angle

  // Structured cheekbones with a soft hollow beneath, flatter temples, fuller back of the skull.
  x += side * 0.006 * gauss((ny - 0.04) ** 2 + (nz - 0.55) ** 2, 0.15);
  z += 0.003 * gauss((ax - 0.55) ** 2 + (ny - 0.05) ** 2, 0.12) * front;
  z -= 0.0035 * gauss((ax - 0.55) ** 2 + (ny + 0.28) ** 2, 0.1) * front;
  x -= side * 0.003 * gauss((ny - 0.32) ** 2 + nz * nz, 0.2);
  if (nz < 0 && ny > -0.2) z *= 1.04;

  // Brow ridge and eye sockets.
  z += 0.005 * gauss((ny - 0.3) ** 2, 0.07) * front ** 3;
  for (const s of [-1, 1]) z -= 0.0075 * gauss((nx - s * 0.37) ** 2 + (ny - 0.13) ** 2 * 1.6, 0.1) * front ** 2;

  // Nose: bridge rising to the tip, quick return underneath, nostril wings.
  if (front > 0.55) {
    let h = 0;
    if (ny <= 0.16 && ny >= -0.27) h = 0.003 + 0.019 * ((0.16 - ny) / 0.43) ** 1.5;
    else if (ny < -0.27 && ny > -0.335) h = 0.022 * (1 - (-0.27 - ny) / 0.065) ** 2;
    const width = 0.05 + 0.06 * THREE.MathUtils.clamp((0.16 - ny) / 0.43, 0, 1);
    z += h * gauss(nx * nx, width);
    z += 0.0065 * gauss((ax - 0.13) ** 2 + (ny + 0.3) ** 2, 0.045);
  }

  // Lips, philtrum and the mouth line (deeper and wider with the smile).
  if (front > 0.5) {
    const mw = 0.27 + smile * 0.05;
    z += 0.0045 * gauss((ny + 0.42 - smile * 0.004) ** 2, 0.033) * gauss(nx * nx, mw * 0.95);
    z += 0.006 * gauss((ny + 0.525 + smile * 0.008) ** 2, 0.038) * gauss(nx * nx, mw * 0.85);
    z -= (0.0042 + smile * 0.0025) * gauss((ny - mouthLine(nx, smile)) ** 2, 0.013 + smile * 0.008) * gauss(nx * nx, mw);
    z -= 0.0014 * gauss(nx * nx, 0.03) * gauss((ny + 0.37) ** 2, 0.03);
    // Smile: corners pulled up and out, cheeks lifted.
    const corner = gauss((ax - 0.29) ** 2 + (ny + 0.47) ** 2, 0.07);
    y += smile * 0.009 * corner;
    x += side * smile * 0.0035 * corner;
    const cheek = gauss((ax - 0.42) ** 2 + (ny + 0.24) ** 2, 0.12);
    z += smile * 0.005 * cheek;
    y += smile * 0.004 * cheek;
  }
  return out.set(x, y, z);
}

/** Unit sphere, optionally keeping only triangles whose vertices pass `keep`. */
function sphereGrid(w: number, h: number, keep?: (nx: number, ny: number, nz: number) => boolean) {
  const g = new THREE.SphereGeometry(1, w, h);
  if (keep) {
    const p = g.getAttribute('position');
    const src = g.getIndex()!;
    const ok = (i: number) => keep(p.getX(i), p.getY(i), p.getZ(i));
    const index: number[] = [];
    for (let i = 0; i < src.count; i += 3) {
      const a = src.getX(i);
      const b = src.getX(i + 1);
      const c = src.getX(i + 2);
      if (ok(a) && ok(b) && ok(c)) index.push(a, b, c);
    }
    g.setIndex(index);
  }
  return g;
}

/**
 * Moves the unit-sphere vertices onto the sculpted surface (pushed out by `thickness` along the
 * surface normal), and adds the smiling shape as a morph target.
 */
function shapeOnto(
  g: THREE.BufferGeometry,
  thickness: (nx: number, ny: number, nz: number) => number,
  lift?: (nx: number, ny: number, nz: number) => number,
  /** Per-vertex opacity, for soft edges (needs a transparent, vertex-coloured material). */
  alpha?: (nx: number, ny: number, nz: number) => number
) {
  const unit = g.getAttribute('position').clone();
  const build = (smile: number) => {
    const out = new Float32Array(unit.count * 3);
    const p = new THREE.Vector3();
    const n = new THREE.Vector3();
    for (let i = 0; i < unit.count; i++) {
      const nx = unit.getX(i);
      const ny = unit.getY(i);
      const nz = unit.getZ(i);
      sculpt(nx, ny, nz, smile, p);
      n.set(nx / R.x, ny / R.y, nz / R.z).normalize();
      const t = thickness(nx, ny, nz);
      p.addScaledVector(n, t);
      if (lift) p.y += lift(nx, ny, nz);
      // The head centre is baked in (translate() would move the base shape but not the morph).
      out.set([p.x + CENTER.x, p.y + CENTER.y, p.z + CENTER.z], i * 3);
    }
    return out;
  };
  g.setAttribute('position', new THREE.BufferAttribute(build(0), 3));
  g.computeVertexNormals();
  const smileGeo = new THREE.BufferGeometry();
  smileGeo.setAttribute('position', new THREE.BufferAttribute(build(1), 3));
  smileGeo.setIndex(g.getIndex());
  smileGeo.computeVertexNormals();
  g.morphAttributes.position = [smileGeo.getAttribute('position')];
  g.morphAttributes.normal = [smileGeo.getAttribute('normal')];
  smileGeo.dispose();
  if (alpha) {
    const rgba = new Float32Array(unit.count * 4);
    for (let i = 0; i < unit.count; i++) rgba.set([1, 1, 1, alpha(unit.getX(i), unit.getY(i), unit.getZ(i))], i * 4);
    g.setAttribute('color', new THREE.BufferAttribute(rgba, 4));
  }
  return g;
}

/** Tileable value noise, painted into a canvas, for stubble and hair bump maps. */
function noiseTexture(own: Own, opts: { size: number; streaks: boolean; repeat: [number, number] }) {
  const { size, streaks } = opts;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 11;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  if (streaks) {
    // Fine strands running along v (root to tip).
    const cols = new Float32Array(size).map(() => rand());
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        const v = 0.55 * cols[x] + 0.3 * cols[(x + 1) % size] + 0.15 * rand();
        const c = Math.round(255 * v);
        img.data.set([c, c, c, 255], (y * size + x) * 4);
      }
  } else {
    for (let i = 0; i < size * size; i++) {
      const c = Math.round(255 * (rand() * 0.8 + 0.2 * rand()));
      img.data.set([c, c, c, 255], i * 4);
    }
  }
  ctx.putImageData(img, 0, 0);
  const tex = own(new THREE.CanvasTexture(canvas));
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(...opts.repeat);
  return tex;
}

export interface HeadParts {
  /** Eye groups; their Y scale is set by smile squint × blink. */
  eyes: THREE.Object3D[];
  setSmile: (smile: number, eyeOpen: number) => void;
}

export function buildHead(head: THREE.Object3D, own: Own): HeadParts {
  /* ---------- Skin: sculpted surface with lip tint ---------- */
  const skinGeo = own(shapeOnto(sphereGrid(120, 90), () => 0));
  {
    // Vertex colours: lips slightly darker and redder than the skin.
    const unit = new THREE.SphereGeometry(1, 120, 90);
    const p = unit.getAttribute('position');
    const colors = new Float32Array(p.count * 3);
    const c = new THREE.Color();
    for (let i = 0; i < p.count; i++) {
      const nx = p.getX(i);
      const ny = p.getY(i);
      const nz = p.getZ(i);
      const lip = nz > 0.6 ? gauss(nx * nx, 0.24) * gauss((ny + 0.475) ** 2, 0.05) : 0;
      c.copy(COLORS.skin).lerp(COLORS.lips, Math.min(1, lip * 1.15));
      colors.set([c.r, c.g, c.b], i * 3);
    }
    unit.dispose();
    skinGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  }
  const skinMat = own(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.58 }));
  const skin = new THREE.Mesh(skinGeo, skinMat);
  skin.name = 'face';
  head.add(skin);

  /* ---------- Beard: jaw, chin and sideburns; clean cheeks ---------- */
  const cheekLine = (nz: number) => -0.08 - 0.37 * Math.max(0, nz); // straight boxed line, sideburn → mouth corner
  const inLipsCore = (nx: number, ny: number) => Math.abs(nx) < 0.27 && ny > -0.56 && ny < -0.41;
  /** 0 on the lips, 1 away from them, with a soft transition. */
  const lipFade = (nx: number, ny: number) =>
    1 - (1 - smoothstep(0.27, 0.32, Math.abs(nx))) * smoothstep(-0.585, -0.56, ny) * (1 - smoothstep(-0.41, -0.385, ny));
  const stubble = noiseTexture(own, { size: 256, streaks: false, repeat: [10, 6] });
  const beardMat = own(
    new THREE.MeshStandardMaterial({
      color: COLORS.beard,
      roughness: 0.95,
      bumpMap: stubble,
      bumpScale: 1.2,
      vertexColors: true,
      transparent: true,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
    })
  );
  const beardGeo = own(
    shapeOnto(
      // Mask reaches past the visible edge, where alpha is already 0, so its triangle steps never show.
      sphereGrid(136, 102, (nx, ny, nz) => nz > -0.24 && ny < cheekLine(nz) + 0.04 && ny > -0.998 && !inLipsCore(nx, ny)),
      (nx, ny, nz) => {
        const edge = smoothstep(-0.02, 0.08, cheekLine(nz) - ny); // taper into the cheek
        const lipEdge = lipFade(nx, ny);
        const back = smoothstep(-0.18, 0.05, nz); // taper toward the ears
        const chin = 1 + 0.3 * smoothstep(-0.6, -0.9, ny); // a little fuller on the chin
        return 0.0045 * chin * edge * back * lipEdge;
      },
      undefined,
      (nx, ny, nz) => smoothstep(-0.015, 0.03, cheekLine(nz) - ny) * smoothstep(-0.2, -0.04, nz) * lipFade(nx, ny)
    )
  );
  head.add(new THREE.Mesh(beardGeo, beardMat));

  /* ---------- Moustache ---------- */
  const moustacheGeo = own(
    shapeOnto(
      sphereGrid(136, 102, (nx, ny, nz) => nz > 0.55 && Math.abs(nx) < 0.4 && ny > -0.47 - 0.04 * (Math.abs(nx) / 0.36) ** 2 && ny < -0.32),
      (nx, ny) => {
        const fx = 1 - smoothstep(0.24, 0.36, Math.abs(nx));
        const fy = gauss((ny + 0.383 + 0.02 * (nx / 0.36) ** 2) ** 2, 0.026);
        return 0.004 * fx * fy;
      },
      undefined,
      (nx, ny) => (1 - smoothstep(0.26, 0.36, Math.abs(nx))) * Math.min(1, 1.6 * gauss((ny + 0.383 + 0.02 * (nx / 0.36) ** 2) ** 2, 0.03))
    )
  );
  head.add(new THREE.Mesh(moustacheGeo, beardMat));

  /* ---------- Hair: short, swept up and to his left ---------- */
  const hairline = (nx: number, nz: number) =>
    nz >= 0 ? 0.2 + 0.56 * nz ** 1.2 - 0.05 * Math.abs(nx) * nz : 0.2 - 0.7 * Math.min(1, -nz * 1.5);
  const strands = noiseTexture(own, { size: 512, streaks: true, repeat: [9, 2] });
  const hairMat = own(
    new THREE.MeshStandardMaterial({
      color: COLORS.hair,
      roughness: 0.62,
      roughnessMap: strands,
      bumpMap: strands,
      bumpScale: 1.4,
      vertexColors: true,
      transparent: true,
      polygonOffset: true,
      polygonOffsetFactor: -1,
    })
  );
  const hairThickness = (nx: number, ny: number, nz: number) => {
    const edge = smoothstep(0, 0.26, ny - hairline(nx, nz)); // volume builds up from the hairline
    const top = 0.011 * smoothstep(0.3, 0.85, ny);
    const quiff = 0.021 * gauss((nz - 0.3) ** 2 + (ny - 0.88) ** 2, 0.21) * (1 + 0.4 * nx);
    const sides = 1 - 0.55 * smoothstep(0.55, 0.95, Math.abs(nx)) * (1 - smoothstep(0.55, 0.85, ny));
    const part = 0.005 * gauss((nx + 0.42) ** 2, 0.035) * smoothstep(0.45, 0.8, ny) * (nz > -0.3 ? 1 : 0);
    // Strand groups: soft ridges running front to back over the top.
    const ridges = 0.0013 * Math.sin(nx * 46 + ny * 5) * smoothstep(0.35, 0.8, ny) * edge;
    return Math.max(0.001, (0.0035 + top + quiff) * sides * edge - part + ridges);
  };
  const hairGeo = own(
    shapeOnto(
      sphereGrid(136, 102, (nx, ny, nz) => ny > hairline(nx, nz) - 0.03),
      hairThickness,
      // Lift the front so the quiff sweeps upward.
      (nx, ny, nz) => 0.6 * hairThickness(nx, ny, nz) * smoothstep(0.1, 0.8, nz) * smoothstep(0.5, 0.85, ny),
      (nx, ny, nz) => smoothstep(-0.02, 0.03, ny - hairline(nx, nz))
    )
  );
  head.add(new THREE.Mesh(hairGeo, hairMat));

  /* ---------- Ears ---------- */
  const earMat = own(new THREE.MeshStandardMaterial({ color: COLORS.skin, roughness: 0.6 }));
  const earGeo = own(new THREE.SphereGeometry(1, 20, 16));
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(earGeo, earMat);
    ear.position.set(s * (R.x + 0.002), CENTER.y - 0.004, -0.006);
    ear.scale.set(0.006, 0.026, 0.017);
    ear.rotation.set(0, s * -0.35, s * 0.08);
    head.add(ear);
    const lobe = new THREE.Mesh(earGeo, earMat);
    lobe.position.set(s * (R.x + 0.004), CENTER.y - 0.004, -0.008);
    lobe.scale.set(0.004, 0.02, 0.012);
    head.add(lobe);
  }

  /* ---------- Eyes with lids ---------- */
  const surface = (nx: number, ny: number) => sculpt(nx, ny, Math.sqrt(Math.max(0, 1 - nx * nx - ny * ny)), 0, new THREE.Vector3()).add(CENTER);
  const eyeWhite = own(new THREE.MeshStandardMaterial({ color: COLORS.eyeWhite, roughness: 0.25 }));
  const iris = own(new THREE.MeshStandardMaterial({ color: COLORS.iris, roughness: 0.2 }));
  const pupil = own(new THREE.MeshStandardMaterial({ color: '#050404', roughness: 0.1 }));
  const lidMat = own(new THREE.MeshStandardMaterial({ color: COLORS.skin, roughness: 0.6, side: THREE.DoubleSide }));
  const lashMat = own(new THREE.MeshStandardMaterial({ color: '#0d0a09', roughness: 0.6 }));
  const ball = own(new THREE.SphereGeometry(0.0115, 24, 18));
  const irisGeo = own(new THREE.SphereGeometry(0.0066, 20, 14));
  const pupilGeo = own(new THREE.SphereGeometry(0.0031, 14, 10));
  const lidGeo = own(new THREE.SphereGeometry(0.0123, 24, 10, 0, Math.PI * 2, 0, Math.PI * 0.34));
  const lashGeo = own(new THREE.TorusGeometry(0.0113, 0.0007, 6, 24, Math.PI));
  const eyes: THREE.Object3D[] = [];
  for (const s of [-1, 1]) {
    const pos = surface(s * 0.37, 0.12);
    const eye = new THREE.Group();
    eye.position.set(pos.x, pos.y, pos.z - 0.0075);
    const white = new THREE.Mesh(ball, eyeWhite);
    white.scale.set(1, 0.9, 0.85);
    eye.add(white);
    const ir = new THREE.Mesh(irisGeo, iris);
    ir.position.z = 0.0075;
    ir.scale.z = 0.45;
    eye.add(ir);
    const pu = new THREE.Mesh(pupilGeo, pupil);
    pu.position.z = 0.0092;
    pu.scale.z = 0.4;
    eye.add(pu);
    const lid = new THREE.Mesh(lidGeo, lidMat);
    lid.rotation.x = 0.12; // covers the top of the eye
    eye.add(lid);
    const lash = new THREE.Mesh(lashGeo, lashMat);
    lash.rotation.x = 0.12;
    lash.position.set(0, 0.0058, 0.0058);
    lash.scale.set(1, 0.55, 1);
    eye.add(lash);
    head.add(eye);
    eyes.push(eye);
  }

  /* ---------- Eyebrows: arched, thicker toward the inner end ---------- */
  const browMat = own(new THREE.MeshStandardMaterial({ color: COLORS.hair, roughness: 0.8, bumpMap: stubble, bumpScale: 0.8 }));
  const brows = new THREE.Group();
  head.add(brows);
  for (const s of [-1, 1]) {
    const pts = [0.16, 0.27, 0.38, 0.49, 0.57].map((ax, i) => {
      const ny = 0.335 + [0, 0.025, 0.035, 0.025, 0.0][i];
      return surface(s * ax, ny).add(new THREE.Vector3(0, 0, 0.0025));
    });
    const curve = new THREE.CatmullRomCurve3(pts);
    brows.add(new THREE.Mesh(own(new THREE.TubeGeometry(curve, 24, 0.0036, 8)), browMat));
  }

  /* ---------- Teeth, revealed as the smile deepens the mouth line ---------- */
  const teethMat = own(new THREE.MeshStandardMaterial({ color: COLORS.teeth, roughness: 0.3 }));
  const mouthMat = own(new THREE.MeshStandardMaterial({ color: COLORS.mouth, roughness: 0.8 }));
  const mouthPos = surface(0, -0.475);
  const mouthInner = new THREE.Mesh(own(new THREE.SphereGeometry(1, 24, 12)), mouthMat);
  mouthInner.position.set(0, mouthPos.y, mouthPos.z - 0.0058);
  mouthInner.scale.set(0.02, 0.004, 0.006);
  mouthInner.userData.keep = true; // visibility toggles with the smile
  head.add(mouthInner);
  const teeth = new THREE.Mesh(own(new THREE.CylinderGeometry(0.03, 0.03, 0.006, 32, 1, true, -0.62, 1.24)), teethMat);
  teeth.position.set(0, mouthPos.y + 0.0012, mouthPos.z - 0.033);
  teeth.userData.keep = true;
  head.add(teeth);

  /* ---------- Glasses: boxy rectangular frames, brushed gold ---------- */
  const gold = own(
    new THREE.MeshPhysicalMaterial({ color: COLORS.gold, metalness: 1, roughness: 0.24, clearcoat: 0.6, clearcoatRoughness: 0.2 })
  );
  const lensMat = own(
    new THREE.MeshPhysicalMaterial({ color: '#f4f8ff', roughness: 0.04, transparent: true, opacity: 0.1, depthWrite: false, envMapIntensity: 1.4 })
  );
  const glasses = new THREE.Group();
  glasses.name = 'glasses';
  head.add(glasses);
  const eyeCenter = surface(0.37, 0.12);
  const frameZ = surface(0, 0.14).z + 0.0115;
  const W = 0.051;
  const H = 0.035;
  const rounded = (w: number, h: number, r: number) => {
    const shape = new THREE.Shape();
    const x = -w / 2;
    const y = -h / 2;
    shape.moveTo(x + r, y);
    shape.lineTo(x + w - r, y);
    shape.quadraticCurveTo(x + w, y, x + w, y + r);
    shape.lineTo(x + w, y + h - r);
    shape.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    shape.lineTo(x + r, y + h);
    shape.quadraticCurveTo(x, y + h, x, y + h - r);
    shape.lineTo(x, y + r);
    shape.quadraticCurveTo(x, y, x + r, y);
    return shape;
  };
  const rimShape = rounded(W, H, 0.007);
  rimShape.holes.push(rounded(W - 0.0064, H - 0.0064, 0.0045) as unknown as THREE.Path);
  const rimGeo = own(new ExtrudeGeometry(rimShape, { depth: 0.0022, bevelEnabled: true, bevelThickness: 0.0006, bevelSize: 0.0005, bevelSegments: 2, curveSegments: 10 }));
  rimGeo.translate(0, 0, -0.0011);
  const lensGeo = own(new THREE.ShapeGeometry(rounded(W - 0.005, H - 0.005, 0.005), 8));
  const lensOffset = eyeCenter.x + 0.0015;
  for (const s of [-1, 1]) {
    const rim = new THREE.Mesh(rimGeo, gold);
    rim.position.set(s * lensOffset, eyeCenter.y + 0.002, frameZ);
    rim.rotation.y = s * 0.1; // follows the face's curve
    glasses.add(rim);
    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.copy(rim.position).add(new THREE.Vector3(0, 0, -0.0004));
    lens.rotation.copy(rim.rotation);
    glasses.add(lens);
    // Hinge block and temple arm back to the ear.
    const outer = new THREE.Vector3(s * (lensOffset + W / 2 - 0.001), eyeCenter.y + 0.008, frameZ - 0.003);
    const hinge = new THREE.Mesh(own(new THREE.BoxGeometry(0.004, 0.0055, 0.006)), gold);
    hinge.position.copy(outer);
    glasses.add(hinge);
    const end = new THREE.Vector3(s * (R.x + 0.004), eyeCenter.y + 0.011, -0.012);
    const dir = end.clone().sub(outer);
    const temple = new THREE.Mesh(own(new THREE.BoxGeometry(0.0022, 0.0034, dir.length())), gold);
    temple.position.copy(outer).addScaledVector(dir, 0.5);
    temple.quaternion.setFromUnitVectors(new THREE.Vector3(0, 0, 1), dir.normalize());
    glasses.add(temple);
    // Nose pad
    const pad = new THREE.Mesh(own(new THREE.SphereGeometry(0.0022, 10, 8)), lensMat);
    pad.position.set(s * 0.0095, eyeCenter.y - 0.007, frameZ - 0.006);
    glasses.add(pad);
  }
  // Bridge: straight bar between the rims.
  const bridgeLen = 2 * lensOffset - W + 0.003;
  const bridge = new THREE.Mesh(own(new THREE.BoxGeometry(bridgeLen, 0.0028, 0.0024)), gold);
  bridge.position.set(0, eyeCenter.y + 0.008, frameZ + 0.001);
  glasses.add(bridge);

  /* ---------- Face state ---------- */
  const morphing = [skin, ...head.children.filter((o): o is THREE.Mesh => o instanceof THREE.Mesh && !!o.geometry.morphAttributes.position)];
  return {
    eyes,
    setSmile(smile, eyeOpen) {
      for (const m of morphing) {
        if (!m.morphTargetInfluences) m.updateMorphTargets();
        m.morphTargetInfluences![0] = smile;
      }
      const open = (1 - smile * 0.14) * eyeOpen;
      for (const e of eyes) e.scale.y = Math.max(0.08, open);
      teeth.scale.y = 0.2 + smile * 0.8;
      teeth.visible = smile > 0.4;
      mouthInner.visible = smile > 0.4;
      brows.position.y = smile * 0.0025;
    },
  };
}
