import { AnimationClip, Euler, Quaternion, QuaternionKeyframeTrack, Vector3 } from 'three';

/**
 * Bone name → rotation in radians: Euler [x, y, z], optionally followed by a twist about the
 * bone's own long axis (local Y), applied last, for forearm roll without bending the joint.
 */
export type Rotation = readonly [number, number, number] | readonly [number, number, number, number];
export type Pose = Record<string, Rotation>;

export interface Key {
  t: number;
  pose: Pose;
}

const euler = new Euler();
const quat = new Quaternion();
const twist = new Quaternion();
const AXIS_Y = new Vector3(0, 1, 0);

/**
 * Builds a clip from posed keyframes. A bone missing from a key keeps the value of the
 * nearest key that has it, so keys only need the bones that move.
 */
export function clipFromKeys(name: string, duration: number, keys: Key[]): AnimationClip {
  const bones = new Set(keys.flatMap((k) => Object.keys(k.pose)));
  const tracks: QuaternionKeyframeTrack[] = [];
  for (const bone of bones) {
    const times: number[] = [];
    const values: number[] = [];
    for (const key of keys) {
      const r = key.pose[bone];
      if (!r) continue;
      quat.setFromEuler(euler.set(r[0], r[1], r[2]));
      if (r.length > 3 && r[3]) quat.multiply(twist.setFromAxisAngle(AXIS_Y, r[3]!));
      times.push(key.t);
      values.push(quat.x, quat.y, quat.z, quat.w);
    }
    tracks.push(new QuaternionKeyframeTrack(`${bone}.quaternion`, times, values));
  }
  return new AnimationClip(name, duration, tracks);
}

/** Pose with every value of `over` layered on top of `base`. */
export const merge = (...poses: Pose[]): Pose => Object.assign({}, ...poses);

const trackBone = (trackName: string) => trackName.slice(0, trackName.lastIndexOf('.'));

/** Copy of a clip keeping only the tracks of the given bones. */
export function onlyBones(clip: AnimationClip, bones: string[], name = `${clip.name}-only`) {
  const set = new Set(bones);
  return new AnimationClip(name, clip.duration, clip.tracks.filter((t) => set.has(trackBone(t.name))));
}

/** Copy of a clip without the tracks of the given bones. */
export function withoutBones(clip: AnimationClip, bones: string[], name = `${clip.name}-without`) {
  const set = new Set(bones);
  return new AnimationClip(name, clip.duration, clip.tracks.filter((t) => !set.has(trackBone(t.name))));
}
