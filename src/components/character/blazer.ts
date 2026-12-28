import * as THREE from 'three';

/*
 * Blazer front for the stylized character: a lathe-turned chest whose surface is displaced to
 * form notched lapels with a rolled edge, a recessed white shirt and raised collar points.
 * Colour and bump (weave + pull folds) are painted in the same (u, v) space as the geometry.
 */

type Own = <T extends { dispose: () => void }>(x: T) => T;

export const BLAZER_COLORS = { cloth: '#111113', lapel: '#0d0d0f', shirt: '#f4f5f7', placket: '#dcdfe4' };

/** Chest silhouette (height, radius) in the chest bone's space, before CHEST_SCALE. */
const CHEST_KEYS: [number, number][] = [
  [-0.19, 0.133],
  [-0.16, 0.135],
  [-0.08, 0.142],
  [0.0, 0.152],
  [0.06, 0.161],
  [0.1, 0.165],
  [0.13, 0.155],
  [0.155, 0.12],
  [0.172, 0.075],
  [0.182, 0.038],
];
export const CHEST_SCALE = { x: 1.12, z: 0.64 };

/** Dense, smooth profile so lapel edges can be displaced cleanly. */
const PROFILE: THREE.Vector2[] = new THREE.SplineCurve(CHEST_KEYS.map(([y, r]) => new THREE.Vector2(r, y))).getPoints(48);
const TOP = PROFILE[PROFILE.length - 1].y;

/* ---------- Tailoring, as functions of height y and horizontal offset x (metres) ---------- */
const V_BOTTOM = -0.04; // where the lapels meet at the top button
const smooth = (a: number, b: number, x: number) => {
  const t = THREE.MathUtils.clamp((x - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
};
const along = (y: number) => THREE.MathUtils.clamp((y - V_BOTTOM) / (TOP - V_BOTTOM), 0, 1);
/** Half-width of the visible shirt. */
const shirtHalf = (y: number) => (y < V_BOTTOM ? 0 : 0.058 * along(y) ** 0.9);
/** Lapel width beyond the shirt: widens to the peak, then the notch, then the collar. */
function lapelWidth(y: number) {
  if (y < V_BOTTOM) return 0;
  const t = along(y);
  const lapel = 0.01 + 0.036 * smooth(0, 0.72, t);
  const notch = 1 - 0.55 * Math.exp(-((t - 0.8) ** 2) / (2 * 0.025 ** 2));
  const collar = t > 0.8 ? 1 - 0.35 * smooth(0.8, 1, t) : 1;
  return lapel * notch * collar;
}
/** Shirt collar points lying on the chest at the top of the V. */
const collarPoint = (x: number, y: number) => {
  const ax = Math.abs(x);
  const t = along(y);
  return t > 0.72 && ax < shirtHalf(y) + 0.004 && ax > shirtHalf(y) - 0.022 * smooth(0.72, 0.95, t) ? smooth(0.72, 0.8, t) : 0;
};

/** Height → (lathe v, radius), interpolated over the dense profile. */
function profileAt(y: number) {
  const n = PROFILE.length;
  for (let j = 0; j < n - 1; j++) {
    const a = PROFILE[j];
    const b = PROFILE[j + 1];
    if (y >= a.y && y <= b.y) {
      const t = (y - a.y) / (b.y - a.y || 1);
      return { v: (j + t) / (n - 1), r: a.x + (b.x - a.x) * t };
    }
  }
  const last = y < PROFILE[0].y ? PROFILE[0] : PROFILE[n - 1];
  return { v: y < PROFILE[0].y ? 0 : 1, r: last.x };
}

export function buildChest(own: Own) {
  const geometry = own(new THREE.LatheGeometry(PROFILE, 160, Math.PI)); // seam at the back; front faces +Z
  geometry.computeVertexNormals();
  const pos = geometry.getAttribute('position');
  const nor = geometry.getAttribute('normal');
  for (let i = 0; i < pos.count; i++) {
    const z = pos.getZ(i);
    if (z <= 0) continue;
    const x = pos.getX(i) * CHEST_SCALE.x;
    const y = pos.getY(i);
    const ax = Math.abs(x);
    const sh = shirtHalf(y);
    const lw = lapelWidth(y);
    let d = 0;
    if (y >= V_BOTTOM - 0.01) {
      // Shirt sits behind the lapels; the lapels roll over at their inner edge.
      if (ax < sh) d = -0.0035 * smooth(0, 0.012, sh - ax) * smooth(V_BOTTOM - 0.01, V_BOTTOM + 0.02, y);
      else if (ax < sh + lw + 0.003) d = 0.0045 * smooth(sh, sh + 0.006, ax) * (1 - smooth(sh + lw, sh + lw + 0.003, ax));
      d += 0.004 * collarPoint(x, y);
    }
    if (d !== 0) pos.setXYZ(i, pos.getX(i) + nor.getX(i) * d, y + nor.getY(i) * d, z + nor.getZ(i) * d);
  }
  geometry.computeVertexNormals();

  const { map, bump, roughness } = paintChest(own);
  const material = own(
    new THREE.MeshPhysicalMaterial({
      map,
      bumpMap: bump,
      roughnessMap: roughness,
      bumpScale: 2.2,
      roughness: 1, // per-area roughness comes from the map: matte wool, satin lapels
      sheen: 0.22,
      sheenColor: new THREE.Color('#2b2b2e'),
      sheenRoughness: 0.55,
    })
  );
  return { geometry, material };
}

/** Wool for the sleeves and lower blazer: subtle weave, soft sheen. */
export function blazerFabric(own: Own) {
  const weave = own(weaveTexture());
  weave.repeat.set(6, 3);
  return own(
    new THREE.MeshPhysicalMaterial({
      color: BLAZER_COLORS.cloth,
      bumpMap: weave,
      bumpScale: 1.2,
      roughness: 0.84,
      sheen: 0.22,
      sheenColor: new THREE.Color('#2b2b2e'),
      sheenRoughness: 0.55,
    })
  );
}

function weaveTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const img = ctx.createImageData(size, size);
  let seed = 3;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let y = 0; y < size; y++)
    for (let x = 0; x < size; x++) {
      // Fine twill: diagonal ridges plus fibre noise.
      const twill = 0.5 + 0.5 * Math.sin(((x + y) / size) * Math.PI * 2 * 32);
      const c = Math.round(255 * (0.55 * twill + 0.45 * rand()));
      img.data.set([c, c, c, 255], (y * size + x) * 4);
    }
  ctx.putImageData(img, 0, 0);
  const tex = new THREE.CanvasTexture(canvas);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  return tex;
}

/** Colour (shirt, lapels, buttons, pocket) and bump (weave, pull folds, lapel edges). */
function paintChest(own: Own) {
  const W = 2048;
  const H = 1024;
  // Horizontal offset x at height y → canvas pixel on the scaled lathe.
  const px = (x: number, y: number): [number, number] => {
    const { v, r } = profileAt(y);
    const s = THREE.MathUtils.clamp(x / (r * CHEST_SCALE.x), -0.999, 0.999);
    return [(0.5 + Math.asin(s) / (Math.PI * 2)) * W, (1 - v) * H];
  };
  const ys: number[] = [];
  for (let y = V_BOTTOM; y <= TOP + 1e-6; y += 0.0025) ys.push(Math.min(y, TOP));
  const band = (ctx: CanvasRenderingContext2D, left: (y: number) => number, right: (y: number) => number) => {
    ctx.beginPath();
    ys.forEach((y, i) => (i ? ctx.lineTo(...px(left(y), y)) : ctx.moveTo(...px(left(y), y))));
    [...ys].reverse().forEach((y) => ctx.lineTo(...px(right(y), y)));
    ctx.closePath();
  };

  /* Colour */
  const colour = document.createElement('canvas');
  colour.width = W;
  colour.height = H;
  const c = colour.getContext('2d')!;
  c.fillStyle = BLAZER_COLORS.cloth;
  c.fillRect(0, 0, W, H);
  for (const s of [-1, 1]) {
    band(c, (y) => s * (shirtHalf(y) - 0.002), (y) => s * (shirtHalf(y) + lapelWidth(y)));
    c.fillStyle = BLAZER_COLORS.lapel;
    c.fill();
  }
  band(c, (y) => -shirtHalf(y), (y) => shirtHalf(y));
  c.fillStyle = BLAZER_COLORS.shirt;
  c.fill();
  // Collar points (white over the lapel roll)
  for (const s of [-1, 1]) {
    band(
      c,
      (y) => s * Math.max(0, shirtHalf(y) - 0.022 * smooth(0.72, 0.95, along(y))),
      (y) => s * (shirtHalf(y) + 0.004 * (along(y) > 0.74 ? 1 : 0))
    );
    c.fillStyle = BLAZER_COLORS.shirt;
    c.fill();
  }
  c.strokeStyle = BLAZER_COLORS.placket;
  c.lineWidth = 3;
  c.beginPath();
  c.moveTo(...px(0.003, V_BOTTOM + 0.01));
  c.lineTo(...px(0.003, TOP - 0.03));
  c.stroke();
  c.fillStyle = '#c3c7ce';
  for (const y of [0.025, 0.07, 0.115]) {
    const [x, yy] = px(0.0045, y);
    c.beginPath();
    c.arc(x, yy, 4.5, 0, Math.PI * 2);
    c.fill();
  }
  // Breast pocket welt (character's left)
  c.strokeStyle = '#2b2b33';
  c.lineWidth = 5;
  c.beginPath();
  c.moveTo(...px(0.072, 0.03));
  c.lineTo(...px(0.124, 0.036));
  c.stroke();

  /* Bump: weave everywhere, soft pull folds from the top button, crisp lapel edges */
  const bumpCanvas = document.createElement('canvas');
  bumpCanvas.width = W / 2;
  bumpCanvas.height = H / 2;
  const b = bumpCanvas.getContext('2d')!;
  b.fillStyle = '#808080';
  b.fillRect(0, 0, W / 2, H / 2);
  const half = (p: [number, number]): [number, number] => [p[0] / 2, p[1] / 2];
  b.filter = 'blur(10px)';
  b.lineCap = 'round';
  for (const s of [-1, 1]) {
    for (const [ex, ey, w] of [
      [0.15, 0.07, 26],
      [0.17, -0.02, 22],
      [0.12, 0.13, 18],
    ] as const) {
      b.strokeStyle = 'rgba(40,40,40,0.55)';
      b.lineWidth = w;
      b.beginPath();
      b.moveTo(...half(px(s * 0.02, V_BOTTOM + 0.005)));
      b.lineTo(...half(px(s * ex, ey)));
      b.stroke();
      b.strokeStyle = 'rgba(200,200,200,0.35)';
      b.lineWidth = w * 0.6;
      b.beginPath();
      b.moveTo(...half(px(s * 0.03, V_BOTTOM + 0.012)));
      b.lineTo(...half(px(s * (ex - 0.01), ey + 0.02)));
      b.stroke();
    }
  }
  b.filter = 'none';
  // Weave noise
  const img = b.getImageData(0, 0, W / 2, H / 2);
  let seed = 9;
  const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
  for (let i = 0; i < img.data.length; i += 4) {
    const n = (rand() - 0.5) * 36;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = THREE.MathUtils.clamp(img.data[i] + n, 0, 255);
  }
  b.putImageData(img, 0, 0);

  const map = own(new THREE.CanvasTexture(colour));
  map.colorSpace = THREE.SRGBColorSpace;
  map.anisotropy = 4;
  const bump = own(new THREE.CanvasTexture(bumpCanvas));

  /* Roughness: matte wool, smoother satin lapels, cotton shirt */
  const roughCanvas = document.createElement('canvas');
  roughCanvas.width = W / 4;
  roughCanvas.height = H / 4;
  const r = roughCanvas.getContext('2d')!;
  r.scale(0.25, 0.25);
  r.fillStyle = 'rgb(220,220,220)';
  r.fillRect(0, 0, W, H);
  for (const s of [-1, 1]) {
    band(r, (y) => s * (shirtHalf(y) - 0.002), (y) => s * (shirtHalf(y) + lapelWidth(y)));
    r.fillStyle = 'rgb(155,155,155)';
    r.fill();
  }
  band(r, (y) => -shirtHalf(y), (y) => shirtHalf(y));
  r.fillStyle = 'rgb(185,185,185)';
  r.fill();
  const roughness = own(new THREE.CanvasTexture(roughCanvas));
  return { map, bump, roughness };
}
