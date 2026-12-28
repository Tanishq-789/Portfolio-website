import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/examples/jsm/geometries/RoundedBoxGeometry.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { armBone, BONES, FINGERS, fingerBone, type CharacterRig, type Finger, type Side } from './rig';
import { createStylizedClips, WAVE_BONES } from './stylizedClips';
import { buildHead } from './stylizedHead';
import { blazerFabric, buildChest, CHEST_SCALE } from './blazer';

/*
 * Stylized seated character, built in code from the Hero photo: black side-swept hair, gold
 * double-bridge aviator glasses, short beard and moustache, warm medium-brown skin, black
 * blazer over a white shirt. Units are metres, the character faces +Z, and the rig root sits
 * on the seat surface. Body parts are rigid meshes parented to a Mixamo-named bone hierarchy.
 */

const PALETTE = {
  skin: '#b57b55',
  shirt: '#f3f4f6',
  trousers: '#1d1d22',
};

const ARM = { upper: 0.255, fore: 0.205, hand: 0.085 };
const FINGER_LENGTHS: Record<Exclude<Finger, 'Thumb'>, [number, number, number]> = {
  Index: [0.028, 0.02, 0.017],
  Middle: [0.031, 0.022, 0.018],
  Ring: [0.029, 0.02, 0.017],
  Pinky: [0.022, 0.016, 0.014],
};

/**
 * Where the office goes, in the rig's space (root on the seat surface, facing +Z). The typing
 * pose puts the wrists at the laptop's front edge and the fingertips on its keyboard.
 */
export const STYLIZED_ANCHORS = {
  seatHeight: 0,
  deskHeight: 0.255,
  keyboard: new THREE.Vector3(0, 0.269, 0.42),
  eyes: new THREE.Vector3(0, 0.75, 0.07),
};

export interface CharacterOptions {
  /**
   * Build only the bones and clips, no meshes. Used as the invisible animation driver whose
   * poses are retargeted onto a rigged avatar (see avatarRig.ts).
   */
  skeletonOnly?: boolean;
}

export function createStylizedCharacter({ skeletonOnly = false }: CharacterOptions = {}): CharacterRig {
  const disposables: { dispose: () => void }[] = [];
  const own = <T extends { dispose: () => void }>(x: T) => {
    disposables.push(x);
    return x;
  };
  const standard = (p: THREE.MeshStandardMaterialParameters) => own(new THREE.MeshStandardMaterial(p));

  const M = {
    skin: standard({ color: PALETTE.skin, roughness: 0.62 }),
    blazer: blazerFabric(own),
    shirt: standard({ color: PALETTE.shirt, roughness: 0.7 }),
    collar: standard({ color: PALETTE.shirt, roughness: 0.7, side: THREE.DoubleSide }),
    trousers: standard({ color: PALETTE.trousers, roughness: 0.8 }),
    button: standard({ color: '#08080a', roughness: 0.3 }),
  };

  const root = new THREE.Group();
  root.name = 'StylizedCharacter';
  const bones: Record<string, THREE.Bone> = {};

  const bone = (name: string, parent: THREE.Object3D, x: number, y: number, z: number) => {
    const b = new THREE.Bone();
    b.name = name;
    b.position.set(x, y, z);
    parent.add(b);
    bones[name] = b;
    return b;
  };

  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    parent: THREE.Object3D,
    position: THREE.Vector3Tuple = [0, 0, 0],
    rotation: THREE.Vector3Tuple = [0, 0, 0],
    scale: THREE.Vector3Tuple = [1, 1, 1]
  ) => {
    if (skeletonOnly) return new THREE.Mesh(); // detached stand-in; nothing is added to the rig
    const m = new THREE.Mesh(geometry, material);
    m.position.set(...position);
    m.rotation.set(...rotation);
    m.scale.set(...scale);
    parent.add(m);
    return m;
  };

  const sphereCache = new Map<string, THREE.SphereGeometry>();
  const sphere = (r: number, detail = 20) => {
    const key = `${r}:${detail}`;
    let g = sphereCache.get(key);
    if (!g) {
      g = own(new THREE.SphereGeometry(r, detail, Math.round(detail * 0.75)));
      sphereCache.set(key, g);
    }
    return g;
  };

  const UP = new THREE.Vector3(0, 1, 0);
  /** Tapered limb segment from a to b, with rounded joints at both ends. */
  const rod = (
    parent: THREE.Object3D,
    a: THREE.Vector3Tuple,
    b: THREE.Vector3Tuple,
    r0: number,
    r1: number,
    material: THREE.Material,
    joints = true,
    radial = 16
  ) => {
    if (skeletonOnly) return;
    const from = new THREE.Vector3(...a);
    const dir = new THREE.Vector3(...b).sub(from);
    const length = dir.length();
    const m = add(own(new THREE.CylinderGeometry(r1, r0, length, radial, 1, !joints)), material, parent);
    m.position.copy(from).addScaledVector(dir, 0.5);
    m.quaternion.setFromUnitVectors(UP, dir.normalize());
    if (joints) {
      add(sphere(r0, radial), material, parent, a);
      add(sphere(r1, radial), material, parent, b);
    }
    return m;
  };

  /* ---------------- Skeleton ---------------- */
  const hips = bone(BONES.hips, root, 0, 0.1, 0);
  const spine = bone(BONES.spine, hips, 0, 0.1, 0);
  const spine1 = bone(BONES.spine1, spine, 0, 0.11, 0);
  const spine2 = bone(BONES.spine2, spine1, 0, 0.11, 0);
  const neck = bone(BONES.neck, spine2, 0, 0.14, 0);
  const head = bone(BONES.head, neck, 0, 0.055, 0);
  head.scale.setScalar(1.22); // stylized proportions: slightly larger head (clips only rotate bones)

  /* ---------------- Pelvis and legs (trousers) ---------------- */
  add(sphere(0.15, 24), M.trousers, hips, [0, 0, 0.01], [0, 0, 0], [1.02, 0.55, 0.82]);
  for (const x of [-0.085, 0.085]) rod(hips, [x, -0.03, 0.02], [x * 1.1, -0.06, 0.42], 0.075, 0.062, M.trousers);

  /* ---------------- Torso (blazer) ---------------- */
  const abdomenProfile = [
    new THREE.Vector2(0.15, -0.12),
    new THREE.Vector2(0.145, -0.04),
    new THREE.Vector2(0.142, 0.06),
    new THREE.Vector2(0.141, 0.17),
  ];
  // Matches the chest's bottom section (r 0.133 × CHEST_SCALE) so there is no step at the waist.
  add(own(new THREE.LatheGeometry(abdomenProfile, 48)), M.blazer, spine, [0, 0, 0], [0, 0, 0], [1.05, 1, 0.6]);
  add(sphere(0.006, 10), M.button, spine, [0, 0.06, 0.142 * 0.6 + 0.002]);
  add(sphere(0.006, 10), M.button, spine, [0, -0.02, 0.145 * 0.6 + 0.002]);

  // Chest with tailored lapels, recessed shirt and collar points (see blazer.ts).
  if (!skeletonOnly) {
    const chest = buildChest(own);
    add(chest.geometry, chest.material, spine2, [0, 0, 0], [0, 0, 0], [CHEST_SCALE.x, 1, CHEST_SCALE.z]);
  }

  /* ---------------- Neck and collar ---------------- */
  rod(neck, [0, -0.04, -0.004], [0, 0.09, 0.004], 0.058, 0.054, M.skin, false);
  add(own(new THREE.CylinderGeometry(0.063, 0.07, 0.058, 32, 1, true, 0.55, Math.PI * 2 - 1.1)), M.collar, neck, [0, 0.006, -0.003]);

  /* ---------------- Head (sculpted face, beard, hair, glasses) ---------------- */
  const face = skeletonOnly ? null : buildHead(head, own);

  /* ---------------- Arms and hands ---------------- */
  const buildArm = (side: Side) => {
    const s = side === 'Left' ? 1 : -1; // character's left is +X
    const medial = -s; // toward the body's midline
    const shoulder = bone(armBone(side, 'Shoulder'), spine2, s * 0.03, 0.094, 0);
    const arm = bone(armBone(side, 'Arm'), shoulder, s * 0.135, 0.005, 0);
    const fore = bone(armBone(side, 'ForeArm'), arm, 0, -ARM.upper, 0);
    const hand = bone(armBone(side, 'Hand'), fore, 0, -ARM.fore - 0.03, 0);

    add(sphere(0.046, 20), M.blazer, arm); // shoulder pad
    rod(arm, [0, 0, 0], [0, -ARM.upper, 0], 0.044, 0.038, M.blazer);
    rod(fore, [0, 0, 0], [0, -ARM.fore, 0], 0.037, 0.032, M.blazer);
    rod(fore, [0, -ARM.fore + 0.006, 0], [0, -ARM.fore - 0.03, 0], 0.028, 0.027, M.shirt, false); // shirt cuff
    rod(hand, [0, 0.012, 0], [0, -0.02, 0], 0.021, 0.022, M.skin, false); // wrist
    // Palm: the palm faces -Z in the rest pose (arms hanging, thumbs toward the body)
    add(own(new RoundedBoxGeometry(0.074, ARM.hand, 0.027, 3, 0.01)), M.skin, hand, [0, -ARM.hand / 2 - 0.006, 0]);

    const spread: Record<Exclude<Finger, 'Thumb'>, number> = { Index: 0.025, Middle: 0.008, Ring: -0.009, Pinky: -0.025 };
    for (const finger of FINGERS) {
      if (finger === 'Thumb') {
        const offsets: THREE.Vector3Tuple[] = [
          [medial * 0.016, -0.024, -0.008],
          [medial * 0.008, -0.021, -0.005],
          [medial * 0.004, -0.018, -0.003],
        ];
        let parent: THREE.Object3D = bone(fingerBone(side, 'Thumb', 1), hand, medial * 0.03, -0.022, -0.006);
        offsets.forEach((o, i) => {
          rod(parent, [0, 0, 0], o, 0.0098 - i * 0.0008, 0.009 - i * 0.0008, M.skin, true, 10);
          if (i < 2) parent = bone(fingerBone(side, 'Thumb', (i + 2) as 2 | 3), parent, ...o);
        });
        continue;
      }
      const lengths = FINGER_LENGTHS[finger];
      let parent: THREE.Object3D = bone(fingerBone(side, finger, 1), hand, medial * spread[finger], -ARM.hand - 0.004, 0);
      lengths.forEach((len, i) => {
        rod(parent, [0, 0, 0], [0, -len, 0], 0.0079 - i * 0.0005, 0.0074 - i * 0.0005, M.skin, true, 10);
        if (i < 2) parent = bone(fingerBone(side, finger, (i + 2) as 2 | 3), parent, 0, -len, 0);
      });
    }
  };
  buildArm('Left');
  buildArm('Right');

  /* ---------------- Fewer draw calls: merge rigid parts that share a bone and material ---------------- */
  root.updateMatrixWorld(true);
  const parents: THREE.Object3D[] = [];
  root.traverse((o) => parents.push(o));
  for (const parent of parents) {
    const groups = new Map<string, THREE.Mesh[]>();
    for (const child of parent.children) {
      if (!(child instanceof THREE.Mesh) || child.userData.keep) continue;
      const g = child.geometry as THREE.BufferGeometry;
      const mat = child.material as THREE.Material;
      if (g.morphAttributes.position || g.getAttribute('color') || mat.transparent || !g.getAttribute('uv')) continue;
      const key = `${mat.uuid}:${g.index ? 'i' : 'n'}`;
      groups.set(key, [...(groups.get(key) ?? []), child]);
    }
    for (const meshes of groups.values()) {
      if (meshes.length < 2) continue;
      const parts = meshes.map((m) => {
        m.updateMatrix();
        const g = (m.geometry as THREE.BufferGeometry).clone();
        g.applyMatrix4(m.matrix);
        for (const name of Object.keys(g.attributes)) if (!['position', 'normal', 'uv'].includes(name)) g.deleteAttribute(name);
        return g;
      });
      const merged = mergeGeometries(parts);
      parts.forEach((g) => g.dispose());
      if (!merged) continue;
      const mesh = new THREE.Mesh(own(merged), meshes[0].material);
      meshes.forEach((m) => parent.remove(m));
      parent.add(mesh);
    }
  }
  root.traverse((o) => {
    if (o instanceof THREE.Mesh) o.castShadow = true;
  });

  /* ---------------- Face state: smile and blinks ---------------- */
  let smile = 0;
  let blink = 1; // eye openness multiplier
  let nextBlink = 2.5;
  let blinkT = -1;
  const applyFace = () => face?.setSmile(smile, blink);
  applyFace();

  return {
    root,
    bones,
    clips: createStylizedClips(),
    waveBones: WAVE_BONES,
    headForward: new THREE.Vector3(0, 0, 1),
    // Rest pose: palms face back (−Z), fingers point down (−Y).
    palmToViewer: { bone: armBone('Right', 'Hand'), palm: new THREE.Vector3(0, 0, -1), fingers: new THREE.Vector3(0, -1, 0) },
    setSmile(amount) {
      smile = THREE.MathUtils.clamp(amount, 0, 1);
      applyFace();
    },
    tick(dt) {
      nextBlink -= dt;
      if (nextBlink <= 0 && blinkT < 0) blinkT = 0;
      if (blinkT >= 0) {
        blinkT += dt;
        const p = blinkT / 0.16;
        blink = p < 0.5 ? 1 - p * 2 : p < 1 ? (p - 0.5) * 2 : 1;
        if (p >= 1) {
          blinkT = -1;
          blink = 1;
          nextBlink = 2.2 + Math.random() * 3;
        }
        applyFace();
      }
    },
    anchors: { ...STYLIZED_ANCHORS, keyboard: STYLIZED_ANCHORS.keyboard.clone(), eyes: STYLIZED_ANCHORS.eyes.clone() },
    dispose() {
      disposables.forEach((d) => d.dispose());
    },
  };
}
