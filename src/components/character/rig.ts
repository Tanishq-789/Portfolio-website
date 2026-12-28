import type { AnimationClip, Bone, Object3D, Vector3 } from 'three';

/**
 * Bone names follow Mixamo's humanoid rig as GLTFLoader exposes it ("mixamorig:Hips" →
 * "mixamorigHips"), so a rigged GLB from Mixamo uses the same names as the stylized rig.
 */
export const BONES = {
  hips: 'mixamorigHips',
  spine: 'mixamorigSpine',
  spine1: 'mixamorigSpine1',
  spine2: 'mixamorigSpine2',
  neck: 'mixamorigNeck',
  head: 'mixamorigHead',
} as const;

export type Side = 'Left' | 'Right';
export const FINGERS = ['Thumb', 'Index', 'Middle', 'Ring', 'Pinky'] as const;
export type Finger = (typeof FINGERS)[number];

export const armBone = (side: Side, part: 'Shoulder' | 'Arm' | 'ForeArm' | 'Hand') => `mixamorig${side}${part}`;
export const fingerBone = (side: Side, finger: Finger, joint: 1 | 2 | 3) => `mixamorig${side}Hand${finger}${joint}`;

/** Every bone of one arm, shoulder to fingertips. */
export const armChain = (side: Side) => [
  armBone(side, 'Shoulder'),
  armBone(side, 'Arm'),
  armBone(side, 'ForeArm'),
  armBone(side, 'Hand'),
  ...FINGERS.flatMap((f) => [1, 2, 3].map((j) => fingerBone(side, f, j as 1 | 2 | 3))),
];

/** How the character greets the viewer. */
export type Greeting = 'wave' | 'salute';

/** Clip names the animation controller looks for. */
export type ClipName = 'idle' | 'typing' | 'wave';

/**
 * What the animation controller needs from a character. The stylized character builds one in
 * code; a realistic GLB provides the same shape (see loadGlbRig notes in Character.tsx).
 */
export interface CharacterRig {
  root: Object3D;
  bones: Record<string, Bone>;
  clips: Partial<Record<ClipName, AnimationClip>>;
  /** Bones the wave drives; during a wave the idle clip plays on every other bone. */
  waveBones: string[];
  /** Largest head turn toward the viewer, in radians (default 1). */
  maxLook?: number;
  /** Bone turned toward the viewer (default the head bone). */
  lookBone?: string;
  /**
   * While greeting, this hand is set so its palm faces the viewer flat on, fingers up.
   * `palm` and `fingers` are the hand bone's palm normal and finger direction in its own space.
   */
  palmToViewer?: { bone: string; palm: Vector3; fingers: Vector3 };
  /** Head bone's forward axis in its own space, used to turn the head toward the viewer. */
  headForward: Vector3;
  /** 0 = neutral, 1 = full smile. */
  setSmile: (amount: number) => void;
  /** Expression outside greetings (0 = neutral). Default 0.25, a slight friendly smile. */
  restSmile?: number;
  /** Optional per-frame procedural detail (e.g. blinking); skipped under reduced motion. */
  tick?: (dt: number) => void;
  /** Runs every frame after clips and the head turn are applied (e.g. retargeting to an avatar). */
  afterAnimate?: () => void;
  /** Greeting gestures a rig can do beyond its clips, applied last with a 0–1 weight. */
  applyGesture?: (gesture: 'salute', weight: number) => void;
  /** Where the office scene should put the seat and desk surface, in the rig's space (metres). */
  anchors: { seatHeight: number; deskHeight: number; keyboard: Vector3; /** Between the eyes, typing pose. */ eyes?: Vector3 };
  dispose: () => void;
}
