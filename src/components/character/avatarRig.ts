import * as THREE from 'three';
import { clone as cloneSkinned } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { armBone, BONES, FINGERS, fingerBone, type CharacterRig, type Side } from './rig';
import { createStylizedCharacter } from './stylizedCharacter';

/*
 * Tanishq's rigged full-body avatar (Avaturn export, public/models/tanishq-avatar.glb).
 *
 * The seated clips (idle, typing, wave), the state machine and the head turn all run on the
 * stylized rig's skeleton, kept invisible as a "driver". Every frame its pose is retargeted onto
 * the avatar's skeleton by matching each bone's anatomical frame (bone direction + a lateral
 * reference) between the two rigs, so differences in bone axes, proportions and rest pose
 * (driver: arms down; avatar: T-pose) don't matter. Legs are posed seated once.
 *
 * Avaturn bones use Mixamo's names without the "mixamorig" prefix.
 */

export const AVATAR_URL = '/models/tanishq-avatar.glb';

const PREFIX = 'mixamorig';
const targetName = (driverName: string) => driverName.replace(PREFIX, '');

/** Driver bones in parent-before-child order. */
const TORSO = [BONES.hips, BONES.spine, BONES.spine1, BONES.spine2, BONES.neck, BONES.head];
function armOrder(side: Side) {
  const bones = [armBone(side, 'Shoulder'), armBone(side, 'Arm'), armBone(side, 'ForeArm'), armBone(side, 'Hand')];
  for (const f of FINGERS) for (const j of [1, 2, 3] as const) bones.push(fingerBone(side, f, j));
  return bones;
}
const ORDER = [...TORSO, ...armOrder('Left'), ...armOrder('Right')];

/** The bone each one points at, for its primary (long) axis. */
function childOf(name: string): string | null {
  const side = name.includes('Left') ? 'Left' : name.includes('Right') ? 'Right' : null;
  const chain: Record<string, string> = {
    [BONES.hips]: BONES.spine,
    [BONES.spine]: BONES.spine1,
    [BONES.spine1]: BONES.spine2,
    [BONES.spine2]: BONES.neck,
    [BONES.neck]: BONES.head,
  };
  if (chain[name]) return chain[name];
  if (!side) return null;
  const s = side as Side;
  if (name === armBone(s, 'Shoulder')) return armBone(s, 'Arm');
  if (name === armBone(s, 'Arm')) return armBone(s, 'ForeArm');
  if (name === armBone(s, 'ForeArm')) return armBone(s, 'Hand');
  if (name === armBone(s, 'Hand')) return fingerBone(s, 'Middle', 1);
  const m = name.match(/Hand(\w+?)([123])$/);
  if (m && m[2] !== '3') return name.slice(0, -1) + (Number(m[2]) + 1);
  return null; // fingertips use their parent's direction
}

const v = () => new THREE.Vector3();
const q = () => new THREE.Quaternion();
const worldPos = (o: THREE.Object3D) => o.getWorldPosition(v());
const worldQuat = (o: THREE.Object3D) => o.getWorldQuaternion(q());

/** Orthonormal frame with Y along `primary` and X along `secondary` (made perpendicular). */
function frame(primary: THREE.Vector3, secondary: THREE.Vector3) {
  const y = primary.clone().normalize();
  const x = secondary.clone().addScaledVector(y, -secondary.dot(y));
  if (x.lengthSq() < 1e-8) x.set(1, 0, 0).addScaledVector(y, -y.x);
  x.normalize();
  const z = v().crossVectors(x, y);
  return q().setFromRotationMatrix(new THREE.Matrix4().makeBasis(x, y, z));
}

type BoneLookup = (name: string) => THREE.Object3D | undefined;

/** Anatomical frame of a bone in its rest pose, built the same way for both rigs. */
function restFrame(name: string, get: BoneLookup): THREE.Quaternion {
  const bone = get(name)!;
  const side = name.includes('Left') ? 'Left' : name.includes('Right') ? 'Right' : null;
  // Primary: toward the child bone (fingertips: continue the parent's direction).
  const child = childOf(name);
  let primary: THREE.Vector3;
  if (child && get(child)) primary = worldPos(get(child)!).sub(worldPos(bone));
  else if (name === BONES.head) primary = new THREE.Vector3(0, 1, 0);
  else primary = worldPos(bone).sub(worldPos(bone.parent!));
  // Secondary: torso → the character's left; arm chain → index-to-pinky across the hand;
  // clavicle → up.
  let secondary = new THREE.Vector3(1, 0, 0);
  if (side) {
    const s = side as Side;
    if (name === armBone(s, 'Shoulder')) secondary = new THREE.Vector3(0, 1, 0);
    else secondary = worldPos(get(fingerBone(s, 'Pinky', 1))!).sub(worldPos(get(fingerBone(s, 'Index', 1))!));
  }
  return frame(primary, secondary);
}

/* ---------- Smile ---------- */

/** Bind-pose landmarks on this avatar's face, in metres (measured from the mesh). */
const FACE = { mouthY: 1.651, cornerX: 0.025, lowerLipY: 1.644, eyeY: 1.712, eyeX: 0.032, frontZ: 0.05 };
const gauss = (d2: number, s: number) => Math.exp(-d2 / (2 * s * s));

/** ARKit blendshapes (if the avatar was exported with them) that make up a smile. */
const ARKIT_SMILE: Record<string, number> = {
  mouthSmileLeft: 1,
  mouthSmileRight: 1,
  mouthSmile: 1,
  cheekSquintLeft: 0.45,
  cheekSquintRight: 0.45,
  eyeSquintLeft: 0.25,
  eyeSquintRight: 0.25,
};

/**
 * Adds a closed-mouth smile morph to the face mesh: mouth corners lift and widen, cheeks rise,
 * the lower lip stretches slightly. Offsets are designed in metres in the bind pose and mapped
 * back into the mesh's (possibly quantized) vertex space through its own skinning, per vertex.
 * Returns the morph index, or null if the face can't be found.
 */
function addSmileMorph(mesh: THREE.SkinnedMesh): number | null {
  const geo = mesh.geometry as THREE.BufferGeometry;
  const pos = geo.getAttribute('position');
  if (!pos || !geo.getAttribute('skinIndex')) return null;
  mesh.updateWorldMatrix(true, true);
  mesh.skeleton.update();
  const world = (i: number, local: THREE.Vector3) => mesh.applyBoneTransform(i, local.clone()).applyMatrix4(mesh.matrixWorld);

  const delta = new Float32Array(pos.count * 3);
  const local = v();
  const p = v();
  const d = v();
  const J = new THREE.Matrix3();
  const e = 0.01;
  let moved = 0;
  for (let i = 0; i < pos.count; i++) {
    local.fromBufferAttribute(pos, i);
    p.copy(world(i, local));
    if (p.z < FACE.frontZ || p.y < FACE.mouthY - 0.05 || p.y > FACE.eyeY + 0.01) continue;
    const ax = Math.abs(p.x);
    const side = Math.sign(p.x) || 1;
    const dy = p.y - FACE.mouthY;
    // How far along the mouth toward a corner (0 at the centre, 1 at the corner), fading past it
    // into the cheek. Squared, so the middle of the lips stays put and only the corners move.
    const along = ax <= FACE.cornerX ? ax / FACE.cornerX : Math.exp(-(((ax - FACE.cornerX) / 0.013) ** 2));
    const reach = along * along;
    // Vertical band around the mouth: lips and the skin just above and below them.
    const band = gauss(dy * dy, dy > 0 ? 0.009 : 0.007);
    const mouth = reach * band;
    const cheek = gauss((ax - 0.036) ** 2 + (p.y - (FACE.mouthY + 0.026)) ** 2, 0.012);
    const lowerLid = gauss((ax - FACE.eyeX) ** 2 + (p.y - (FACE.eyeY - 0.012)) ** 2, 0.006);
    const lowerLipCentre = gauss(p.x * p.x + (p.y - FACE.lowerLipY) ** 2, 0.007);
    // Corners up and back toward the ears (the lips stretch wider and thinner, the mouth line
    // curves into a U), cheeks lift and fill out, lower eyelids rise a touch.
    d.set(
      side * 0.0052 * mouth,
      0.0108 * mouth + 0.005 * cheek + 0.0014 * lowerLid - 0.0016 * lowerLipCentre,
      -0.0048 * mouth + 0.0038 * cheek
    );
    if (d.lengthSq() < 1e-12) continue;
    // Local → world is linear for fixed bones; invert it numerically for this vertex.
    const ox = world(i, v().copy(local).add(new THREE.Vector3(e, 0, 0))).sub(p).divideScalar(e);
    const oy = world(i, v().copy(local).add(new THREE.Vector3(0, e, 0))).sub(p).divideScalar(e);
    const oz = world(i, v().copy(local).add(new THREE.Vector3(0, 0, e))).sub(p).divideScalar(e);
    J.set(ox.x, oy.x, oz.x, ox.y, oy.y, oz.y, ox.z, oy.z, oz.z);
    if (Math.abs(J.determinant()) < 1e-12) continue;
    d.applyMatrix3(J.invert());
    delta.set([d.x, d.y, d.z], i * 3);
    moved++;
  }
  if (moved < 20) return null;
  geo.morphTargetsRelative = true;
  geo.morphAttributes.position = [...(geo.morphAttributes.position ?? []), new THREE.BufferAttribute(delta, 3)];
  mesh.updateMorphTargets();
  return geo.morphAttributes.position.length - 1;
}

export function createAvatarRig(gltfScene: THREE.Object3D): CharacterRig {
  const driver = createStylizedCharacter({ skeletonOnly: true });
  driver.root.visible = false;

  const avatar = cloneSkinned(gltfScene); // the loader's cached scene stays untouched
  avatar.name = 'Avatar';
  const root = new THREE.Group();
  root.name = 'AvatarCharacter';
  root.add(driver.root, avatar);

  const targets = new Map<string, THREE.Bone>();
  avatar.traverse((o) => {
    if ((o as THREE.Bone).isBone) targets.set(o.name, o as THREE.Bone);
    const mesh = o as THREE.SkinnedMesh;
    if (mesh.isMesh) {
      mesh.castShadow = true;
      // Bounds come from the bind (T) pose; seated poses would otherwise be culled wrongly.
      mesh.frustumCulled = false;
      const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
      for (const m of mats as THREE.MeshStandardMaterial[]) if (m.envMapIntensity !== undefined) m.envMapIntensity = 0.8;
    }
  });
  const target = (driverName: string) => targets.get(targetName(driverName));
  for (const name of ORDER) if (!target(name)) throw new Error(`Avatar is missing bone ${targetName(name)}`);

  /* ---------- Smile: ARKit blendshapes if present, else a procedural morph (bind pose) ---------- */
  const smileChannels: { mesh: THREE.Mesh; index: number; weight: number }[] = [];
  const ownedGeometries: THREE.BufferGeometry[] = [];
  avatar.traverse((o) => {
    const mesh = o as THREE.Mesh;
    const dict = mesh.isMesh ? mesh.morphTargetDictionary : undefined;
    if (!dict) return;
    for (const [name, weight] of Object.entries(ARKIT_SMILE)) if (name in dict) smileChannels.push({ mesh, index: dict[name], weight });
  });
  if (!smileChannels.length) {
    let face: THREE.SkinnedMesh | undefined;
    avatar.traverse((o) => {
      const m = o as THREE.SkinnedMesh;
      if (m.isSkinnedMesh && (!face || m.name.includes('body') || (m.geometry.getAttribute('position').count > face.geometry.getAttribute('position').count && !face.name.includes('body')))) face = m;
    });
    if (face) {
      face.geometry = face.geometry.clone(); // keep the loader's cached geometry untouched
      ownedGeometries.push(face.geometry);
      const index = addSmileMorph(face);
      if (index !== null) smileChannels.push({ mesh: face, index, weight: 1 });
    }
  }

  /* ---------- Place the avatar's hips on the driver's (rest pose, rig space) ---------- */
  root.updateMatrixWorld(true);
  const headBone = target(BONES.head)!;
  const headRestQuat = worldQuat(headBone);
  const eyeOffset = new THREE.Vector3(0, FACE.eyeY, 0.075).sub(worldPos(headBone)); // bind pose

  /* ---------- Salute: bind-pose measurements of the right arm ---------- */
  const sArm = target(armBone('Right', 'Arm'))!;
  const sFore = target(armBone('Right', 'ForeArm'))!;
  const sHand = target(armBone('Right', 'Hand'))!;
  const sTip = target(fingerBone('Right', 'Middle', 3))!;
  const upperLen = worldPos(sFore).distanceTo(worldPos(sArm));
  const foreLen = worldPos(sHand).distanceTo(worldPos(sFore));
  const handLen = worldPos(sTip).distanceTo(worldPos(sHand)) * 1.12; // to the fingertip
  const foreRestLocal = sFore.quaternion.clone();
  // In the T-pose the right forearm points along −X and the elbow flexes toward +Z: a rotation
  // about world +Y. Express that hinge in the forearm's own space so bends stay anatomical.
  const elbowHinge = new THREE.Vector3(0, 1, 0).applyQuaternion(worldQuat(sFore).invert());
  // The hand's anatomical frame (fingers / index→pinky) relative to its bone orientation.
  const handFrameOffset = restFrame(armBone('Right', 'Hand'), (n) => target(n)).invert().multiply(worldQuat(sHand));
  // Salute target: the outer end of the right eyebrow, relative to the head (bind pose).
  // Fingertips at the outer end of the eyebrow, just above the glasses' outer corner.
  const browOffset = new THREE.Vector3(-0.056, FACE.eyeY + 0.034, 0.066).sub(worldPos(headBone));
  const hipOffset = worldPos(driver.bones[BONES.hips]).sub(worldPos(target(BONES.hips)!));
  avatar.position.add(hipOffset);
  root.updateMatrixWorld(true);

  /* ---------- Per-bone constant: Q_target_world = Q_driver_world · K ---------- */
  const driverGet: BoneLookup = (n) => driver.bones[n];
  const targetGet: BoneLookup = (n) => target(n);
  const K = new Map<string, THREE.Quaternion>();
  for (const name of ORDER) {
    const d = q().copy(worldQuat(driver.bones[name])).invert().multiply(restFrame(name, driverGet));
    const c = restFrame(name, targetGet).invert().multiply(worldQuat(target(name)!));
    K.set(name, d.multiply(c));
  }

  /* ---------- Seated legs (static) ---------- */
  const aim = (bone: THREE.Bone, child: THREE.Object3D, dir: THREE.Vector3) => {
    bone.updateWorldMatrix(true, false);
    const current = worldPos(child).sub(worldPos(bone)).normalize();
    const delta = q().setFromUnitVectors(current, dir.clone().normalize());
    const world = delta.multiply(worldQuat(bone));
    bone.quaternion.copy(worldQuat(bone.parent!).invert().multiply(world));
    bone.updateMatrixWorld(true);
  };
  for (const side of ['Left', 'Right'] as const) {
    const up = targets.get(`${side}UpLeg`);
    const leg = targets.get(`${side}Leg`);
    const foot = targets.get(`${side}Foot`);
    const toe = targets.get(`${side}ToeBase`);
    const s = side === 'Left' ? 1 : -1;
    if (up && leg) aim(up, leg, new THREE.Vector3(s * 0.08, -0.06, 1)); // thighs forward on the seat
    if (leg && foot) aim(leg, foot, new THREE.Vector3(0, -1, 0.08)); // shins down
    if (foot && toe) aim(foot, toe, new THREE.Vector3(0, -0.25, 1)); // feet flat, forward
  }

  /* ---------- Retarget: driver pose → avatar, parents before children ---------- */
  const tmpWorld = q();
  const tmpParent = q();
  const retarget = () => {
    driver.root.updateMatrixWorld(true);
    for (const name of ORDER) {
      const bone = target(name)!;
      tmpWorld.copy(worldQuat(driver.bones[name])).multiply(K.get(name)!);
      bone.parent!.getWorldQuaternion(tmpParent);
      bone.quaternion.copy(tmpParent.invert().multiply(tmpWorld));
      bone.updateMatrixWorld(true);
    }
  };

  /* ---------- Salute: two-bone IK on the avatar's right arm, applied after retargeting ---------- */
  const spine2 = target(BONES.spine2)!;
  const qa = q();
  const qb = q();
  const saluteFrame = (fingers: THREE.Vector3, palm: THREE.Vector3) => {
    // Right hand: index→pinky = palm × fingers (see restFrame's convention).
    const lateral = v().crossVectors(palm, fingers);
    return frame(fingers, lateral).multiply(handFrameOffset);
  };
  const setWorld = (bone: THREE.Object3D, world: THREE.Quaternion, weight: number) => {
    bone.parent!.getWorldQuaternion(qa);
    qb.copy(qa.invert().multiply(world));
    bone.quaternion.slerp(qb, weight);
    bone.updateMatrixWorld(true);
  };
  const salute = (weight: number) => {
    if (weight < 0.001) return;
    root.updateMatrixWorld(true);
    const headTurn = worldQuat(headBone).multiply(headRestQuat.clone().invert());
    const brow = worldPos(headBone).add(browOffset.clone().applyQuaternion(headTurn));
    const body = worldQuat(spine2);
    const forward = new THREE.Vector3(0, 0, 1).applyQuaternion(body);
    const right = new THREE.Vector3(-1, 0, 0).applyQuaternion(body);
    const shoulder = worldPos(sArm);
    // Forearm and flat hand act as one segment ending at the fingertips (straight wrist).
    const a = upperLen;
    const b = foreLen + handLen;
    const toTip = brow.clone().sub(shoulder);
    const d = THREE.MathUtils.clamp(toTip.length(), Math.abs(a - b) + 1e-3, a + b - 1e-3);
    const interior = Math.acos(THREE.MathUtils.clamp((a * a + b * b - d * d) / (2 * a * b), -1, 1));
    // Elbow bend about its natural hinge.
    const foreTarget = foreRestLocal.clone().multiply(q().setFromAxisAngle(elbowHinge, Math.PI - interior));
    const foreBefore = sFore.quaternion.clone();
    sFore.quaternion.copy(foreTarget);
    sFore.updateMatrixWorld(true);
    // Aim the upper arm so the fingertip line points at the brow...
    const elbow = worldPos(sFore);
    const tipNow = worldPos(sHand).sub(elbow).normalize().multiplyScalar(b).add(elbow);
    const aim = q().setFromUnitVectors(tipNow.sub(shoulder).normalize(), toTip.clone().normalize());
    const upperWorld = aim.multiply(worldQuat(sArm));
    const upperBefore = sArm.quaternion.clone();
    setWorld(sArm, upperWorld, 1);
    // ...then swing about that line so the elbow sits low, out to the side and a little forward
    // (a relaxed salute: the forearm rises diagonally to the brow instead of the arm going level).
    const axis = toTip.clone().normalize();
    const pole = right.clone().multiplyScalar(0.42).add(new THREE.Vector3(0, -0.2, 0)).add(forward.clone().multiplyScalar(0.12));
    const onPlane = (vec: THREE.Vector3) => vec.clone().addScaledVector(axis, -vec.dot(axis)).normalize();
    const elbowDir = onPlane(worldPos(sFore).sub(shoulder));
    const poleDir = onPlane(pole);
    let swing = Math.acos(THREE.MathUtils.clamp(elbowDir.dot(poleDir), -1, 1));
    if (v().crossVectors(elbowDir, poleDir).dot(axis) < 0) swing = -swing;
    setWorld(sArm, q().setFromAxisAngle(axis, swing).multiply(worldQuat(sArm)), 1);
    // Blend the arm from its animated pose by `weight`.
    const upperIK = sArm.quaternion.clone();
    sArm.quaternion.copy(upperBefore).slerp(upperIK, weight);
    sFore.quaternion.copy(foreBefore).slerp(foreTarget, weight);
    sArm.updateMatrixWorld(true);
    // Flat, upright hand in line with the forearm, palm facing out toward the viewer.
    const fingers = worldPos(sHand).sub(worldPos(sFore)).normalize();
    const palmWant = forward.clone().multiplyScalar(0.88).add(new THREE.Vector3(0, -0.28, 0));
    const palm = palmWant.addScaledVector(fingers, -palmWant.dot(fingers)).normalize();
    setWorld(sHand, saluteFrame(fingers, palm), weight);
  };

  /* ---------- Desk anchors from the avatar's own reach in the typing pose ---------- */
  const anchors = { ...driver.anchors, keyboard: driver.anchors.keyboard.clone() };
  const typing = driver.clips.typing;
  if (typing) {
    const mixer = new THREE.AnimationMixer(driver.root);
    mixer.clipAction(typing).play();
    mixer.update(0);
    retarget();
    root.updateMatrixWorld(true);
    const tips = (['Left', 'Right'] as const).map((s) => worldPos(target(fingerBone(s, 'Middle', 3))!));
    const wrists = (['Left', 'Right'] as const).map((s) => worldPos(target(armBone(s, 'Hand'))!));
    const keyboard = tips[0].clone().add(tips[1]).multiplyScalar(0.5);
    const wristZ = (wrists[0].z + wrists[1].z) / 2;
    // Fingertips rest on the keys; the laptop deck is ~1.4 cm above the desk.
    anchors.deskHeight = Math.min(tips[0].y, tips[1].y) - 0.016;
    anchors.keyboard = new THREE.Vector3(keyboard.x, anchors.deskHeight + 0.014, Math.max(keyboard.z, wristZ + 0.06));
    // Eyes in the typing pose, so the laptop screen can be aimed at them.
    const headTurn = worldQuat(headBone).multiply(headRestQuat.clone().invert());
    anchors.eyes = worldPos(headBone).add(eyeOffset.clone().applyQuaternion(headTurn));
    mixer.stopAllAction();
    mixer.uncacheRoot(driver.root);
    for (const b of Object.values(driver.bones)) b.quaternion.identity();
  }
  retarget();

  return {
    root,
    bones: driver.bones,
    clips: driver.clips,
    waveBones: driver.waveBones,
    headForward: driver.headForward,
    palmToViewer: driver.palmToViewer,
    setSmile(amount) {
      for (const c of smileChannels) if (c.mesh.morphTargetInfluences) c.mesh.morphTargetInfluences[c.index] = amount * c.weight;
    },
    // Neutral expression between greetings; the smile comes with the wave.
    restSmile: 0,
    afterAnimate: retarget,
    applyGesture: (gesture, weight) => {
      if (gesture === 'salute') salute(weight);
    },
    anchors,
    dispose() {
      driver.dispose();
      ownedGeometries.forEach((g) => g.dispose());
      avatar.traverse((o) => {
        const mesh = o as THREE.SkinnedMesh;
        if (mesh.isSkinnedMesh) mesh.skeleton.dispose();
      });
    },
  };
}
