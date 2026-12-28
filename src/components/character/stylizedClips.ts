import type { AnimationClip } from 'three';
import { armBone, armChain, BONES, FINGERS, fingerBone, type ClipName, type Finger, type Side } from './rig';
import { clipFromKeys, merge, type Key, type Pose } from './clipUtils';

/*
 * Hand-posed clips for the stylized rig. Rest pose: seated upright, arms hanging with palms
 * facing back and thumbs toward the body. Angles are radians, written for the LEFT arm and
 * mirrored for the right. A realistic GLB brings its own (e.g. Mixamo) clips instead.
 */

type V3 = readonly [number, number, number];
type R = readonly [number, number, number] | readonly [number, number, number, number];

interface ArmPose {
  shoulder?: V3;
  arm: V3;
  foreArm: V3;
  /** Roll of the forearm about its own axis (palm turning), radians. */
  foreArmTwist?: number;
  hand: V3;
  /** Finger spread in the palm plane (index out, pinky out), radians. */
  spread?: number;
  /** Curl per finger joint [1, 2, 3]; one triple for all four fingers, or per finger. */
  curl: V3 | Partial<Record<Exclude<Finger, 'Thumb'>, V3>>;
  thumb: V3;
}

const mirror = (r: R, side: Side): R =>
  side === 'Left' ? r : r.length > 3 ? [r[0], -r[1], -r[2], -r[3]!] : [r[0], -r[1], -r[2]];

function arm(side: Side, p: ArmPose): Pose {
  const pose: Record<string, R> = {
    [armBone(side, 'Shoulder')]: mirror(p.shoulder ?? [0, 0, 0], side),
    [armBone(side, 'Arm')]: mirror(p.arm, side),
    [armBone(side, 'ForeArm')]: mirror(p.foreArmTwist ? [...p.foreArm, p.foreArmTwist] : p.foreArm, side),
    [armBone(side, 'Hand')]: mirror(p.hand, side),
  };
  // Spread: index and pinky fan out, middle stays, ring follows the pinky a little.
  const spreadOf: Record<string, number> = { Index: 1, Middle: 0, Ring: -0.55, Pinky: -1 };
  for (const f of FINGERS) {
    if (f === 'Thumb') {
      pose[fingerBone(side, 'Thumb', 1)] = mirror(p.thumb, side);
      pose[fingerBone(side, 'Thumb', 2)] = mirror([p.thumb[0] * 0.6, 0, 0], side);
      pose[fingerBone(side, 'Thumb', 3)] = mirror([p.thumb[0] * 0.5, 0, 0], side);
      continue;
    }
    const curl = (Array.isArray(p.curl) ? p.curl : (p.curl as Record<string, V3>)[f] ?? [0, 0, 0]) as V3;
    const fan = (p.spread ?? 0) * spreadOf[f];
    ([1, 2, 3] as const).forEach((j, i) => (pose[fingerBone(side, f, j)] = mirror([curl[i], 0, i === 0 ? fan : 0], side)));
  }
  return pose;
}

const both = (p: ArmPose, right?: Partial<ArmPose>) => merge(arm('Left', p), arm('Right', { ...p, ...right }));

/* ---------------- Poses ---------------- */

// Solved so the wrists sit ~19 cm apart at the laptop's front edge with level forearms
// (see STYLIZED_ANCHORS.keyboard).
const TYPING_ARM: ArmPose = {
  shoulder: [0, 0, -0.04],
  arm: [-0.6, 0, 0.25],
  foreArm: [-1.3, 0, -0.65],
  hand: [0.22, 0, 0.1],
  // Relaxed, curved fingers (each joint bends a little more toward the tip), slight spread.
  curl: { Index: [0.38, 0.55, 0.35], Middle: [0.42, 0.6, 0.38], Ring: [0.46, 0.6, 0.38], Pinky: [0.5, 0.6, 0.35] },
  spread: 0.06,
  thumb: [0.25, 0, 0.35],
};

const RESTING_ARM: ArmPose = {
  shoulder: [0, 0, -0.02],
  arm: [-0.55, 0, 0.27],
  foreArm: [-1.25, 0, -0.62],
  hand: [0.12, 0, 0.1],
  curl: { Index: [0.22, 0.3, 0.2], Middle: [0.26, 0.34, 0.22], Ring: [0.3, 0.36, 0.22], Pinky: [0.34, 0.36, 0.2] },
  spread: 0.04,
  thumb: [0.15, 0, 0.3],
};

const LEAN_IN: Pose = {
  [BONES.spine]: [0.04, 0, 0],
  [BONES.spine1]: [0.06, 0, 0],
  [BONES.spine2]: [0.04, 0, 0],
  [BONES.neck]: [0.1, 0, 0],
  [BONES.head]: [0.24, 0, 0],
};

const SIT_BACK: Pose = {
  [BONES.spine]: [0.0, 0, 0],
  [BONES.spine1]: [0.02, 0, 0],
  [BONES.spine2]: [0.0, 0, 0],
  [BONES.neck]: [0.06, 0, 0],
  [BONES.head]: [0.14, 0, 0],
};

/** The wave turns the upper body toward the camera and raises the right hand. */
export const WAVE_BONES = [BONES.spine1, BONES.spine2, BONES.neck, BONES.head, ...armChain('Right')];

/* ---------------- Clips ---------------- */

/** Small deterministic PRNG so the typing rhythm looks organic but never changes between loads. */
function rng(seed: number) {
  return () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
}

function typingClip(): AnimationClip {
  const duration = 2.4;
  const step = 0.12;
  const rand = rng(7);
  const base = merge(LEAN_IN, both(TYPING_ARM));
  const keys: Key[] = [];
  const fingers = ['Index', 'Middle', 'Ring'] as const;
  const count = Math.round(duration / step);
  for (let k = 0; k <= count; k++) {
    const t = k * step;
    if (k === count) {
      keys.push({ t, pose: keys[0].pose });
      break;
    }
    const pose: Record<string, V3> = { ...(base as Record<string, V3>) };
    // One or two fingers press on each beat.
    for (const side of ['Left', 'Right'] as const) {
      if (rand() < 0.55) {
        const f = fingers[Math.floor(rand() * fingers.length)];
        const b1 = fingerBone(side, f, 1);
        const b2 = fingerBone(side, f, 2);
        pose[b1] = [pose[b1][0] + 0.32, 0, 0];
        pose[b2] = [pose[b2][0] + 0.18, 0, 0];
      }
      const h = armBone(side, 'Hand');
      const jitter = (rand() - 0.5) * 0.08;
      pose[h] = [pose[h][0] + jitter, pose[h][1], pose[h][2] + (rand() - 0.5) * 0.06 * (side === 'Left' ? 1 : -1)];
    }
    // Head and torso micro-movements.
    const sway = Math.sin((t / duration) * Math.PI * 2);
    pose[BONES.head] = [0.24 + Math.sin((t / duration) * Math.PI * 4) * 0.025, sway * 0.04, 0];
    pose[BONES.spine2] = [0.04 + sway * 0.01, sway * 0.015, 0];
    keys.push({ t, pose });
  }
  return clipFromKeys('typing', duration, keys);
}

function idleClip(): AnimationClip {
  const base = merge(SIT_BACK, both(RESTING_ARM));
  const breathe = (x: number, yaw: number): Pose => ({
    [BONES.spine1]: [0.02 + x, 0, 0],
    [BONES.spine2]: [x * 1.5, 0, 0],
    [BONES.head]: [0.14 - x, yaw, 0],
  });
  return clipFromKeys('idle', 4, [
    { t: 0, pose: merge(base, breathe(0, 0)) },
    { t: 1, pose: breathe(-0.018, 0.05) },
    { t: 2, pose: breathe(0, 0.02) },
    { t: 3, pose: breathe(-0.018, -0.04) },
    { t: 4, pose: breathe(0, 0) },
  ]);
}

function waveClip(): AnimationClip {
  const upper: Pose = {
    [BONES.spine1]: [-0.03, -0.12, 0],
    [BONES.spine2]: [-0.02, -0.16, 0.02],
    [BONES.neck]: [-0.04, -0.08, 0],
    [BONES.head]: [-0.04, -0.08, 0.04],
  };
  // Natural wave: upper arm forward and slightly out, elbow bent so the forearm stands up in
  // front of the upper arm (which also turns the palm toward the viewer), and the side-to-side
  // motion comes from rotating the upper arm about its own axis, like a windscreen wiper.
  // The hand stays open and flat with the fingers spread; at runtime the controller turns its
  // palm to face the viewer flat on (palmToViewer), so the clip only sets the arm.
  const raised = (sway: number, wrist: number): Pose =>
    arm('Right', {
      shoulder: [0, 0, 0.1],
      arm: [-0.7, sway, 0.78], // forward and out to the side, so the hand waves beside the head
      foreArm: [-1.75, 0, 0],
      hand: [0.12, 0, wrist],
      curl: { Index: [0.02, 0.02, 0.01], Middle: [0.02, 0.03, 0.02], Ring: [0.04, 0.05, 0.03], Pinky: [0.06, 0.07, 0.04] },
      spread: 0, // fingers straight and together: a flat palm reads clearly on the avatar
      thumb: [-0.15, 0, 0.75],
    });
  // The wrist lags the arm (counter-sway) so the motion reads as relaxed, not rigid.
  // The arm holds still, raised beside the head; only the hand waves, rocking at the wrist
  // (applied at runtime by the controller's palm-to-viewer constraint).
  const held = merge(upper, raised(0.1, 0));
  return clipFromKeys('wave', 1.0, [
    { t: 0, pose: held },
    { t: 1.0, pose: held },
  ]);
}

export function createStylizedClips(): Partial<Record<ClipName, AnimationClip>> {
  return { idle: idleClip(), typing: typingClip(), wave: waveClip() };
}
