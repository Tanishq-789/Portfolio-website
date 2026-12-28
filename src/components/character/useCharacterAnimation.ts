import { useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { AnimationAction, AnimationMixer, LoopRepeat, MathUtils, Matrix4, Quaternion, Vector3 } from 'three';
import { BONES, type CharacterRig, type Greeting } from './rig';
import { onlyBones, withoutBones } from './clipUtils';

/**
 * States: `typing` / `idle` are the working states; a greeting runs
 * `turning` → `waving` → `returning` and then goes back to the working state.
 */
export type CharacterState = 'idle' | 'typing' | 'turning' | 'waving' | 'returning';

const DURATION = { turning: 0.6, waving: 2, returning: 0.8 } as const;
/** Max head turn toward the viewer, in radians. */
const MAX_LOOK = 1.0;
/** Side-to-side rock of the waving hand at the wrist (the arm holds still), radians. */
const WAVE_SWAY = 0.38;

export interface CharacterController {
  /** Turn to the viewer, smile and wave, then go back to work. Ignored while already greeting. */
  greet: () => void;
  /** Working state to return to after greetings. */
  setWork: (state: 'idle' | 'typing') => void;
  getState: () => CharacterState;
}

interface Options {
  reduceMotion: boolean;
  /** Greet as soon as the character appears. */
  greetOnStart?: boolean;
  onStateChange?: (state: CharacterState) => void;
  /**
   * 'wave' (palm wave) or 'salute'. A salute needs rig.applyGesture; rigs without it wave.
   */
  greeting?: Greeting;
}

const damp = (current: number, target: number, rate: number, dt: number) =>
  MathUtils.lerp(current, target, 1 - Math.exp(-rate * dt));

export function useCharacterAnimation(rig: CharacterRig, { reduceMotion, greetOnStart = true, onStateChange, greeting = 'wave' }: Options) {
  const salute = greeting === 'salute' && !!rig.applyGesture;
  const camera = useThree((s) => s.camera);
  const onChange = useRef(onStateChange);
  onChange.current = onStateChange;

  const engine = useMemo(() => {
    const mixer = new AnimationMixer(rig.root);
    const { idle, typing, wave } = rig.clips;
    if (!idle) throw new Error('Character rig needs an "idle" clip');

    const make = (clip: typeof idle | undefined): AnimationAction | null => {
      if (!clip) return null;
      const a = mixer.clipAction(clip);
      a.setLoop(LoopRepeat, Infinity);
      return a;
    };
    const work = { idle: make(idle)!, typing: make(typing) ?? make(idle)! };
    // During a wave: the wave drives the upper body and waving arm, idle keeps the rest seated.
    const waveUpper = wave ? make(onlyBones(wave, rig.waveBones, 'wave-upper')) : null;
    const idleRest = make(withoutBones(idle, rig.waveBones, 'idle-rest'));

    return { mixer, work, waveUpper, idleRest };
  }, [rig]);

  const state = useRef<CharacterState>('typing');
  const workState = useRef<'idle' | 'typing'>('typing');
  const phaseTime = useRef(0);
  const attention = useRef(0);
  const smile = useRef(0.25);
  const waveClock = useRef(0);
  const started = useRef(false);
  const warmup = useRef(0);
  const warmupFrames = useRef(0);
  const smoothFrames = useRef(0);
  const warmupElapsed = useRef(0);

  /** Single place where states change and clips crossfade. */
  const enter = useMemo(() => {
    const { work, waveUpper, idleRest } = engine;
    return (next: CharacterState) => {
      const current = work[workState.current];
      state.current = next;
      phaseTime.current = 0;
      if (next === 'turning' && waveUpper && idleRest) {
        Object.values(work).forEach((a) => a.fadeOut(DURATION.turning));
        idleRest.reset().setEffectiveWeight(1).fadeIn(DURATION.turning).play();
        waveUpper.reset().setEffectiveWeight(1).fadeIn(DURATION.turning).play();
      } else if (next === 'returning') {
        waveUpper?.fadeOut(DURATION.returning);
        idleRest?.fadeOut(DURATION.returning);
        current.reset().setEffectiveWeight(1).fadeIn(DURATION.returning).play();
      }
      // 'waving' keeps the clips from 'turning'; 'typing'/'idle' after 'returning' are already faded in.
      onChange.current?.(next);
    };
  }, [engine]);

  const controller = useMemo<CharacterController>(
    () => ({
      greet() {
        if (reduceMotion || !engine.waveUpper) return;
        if (state.current === 'turning' || state.current === 'waving') return;
        enter('turning');
      },
      setWork(next) {
        if (workState.current === next) return;
        const prev = engine.work[workState.current];
        workState.current = next;
        if (state.current === 'typing' || state.current === 'idle') {
          prev.fadeOut(0.5);
          engine.work[next].reset().setEffectiveWeight(1).fadeIn(0.5).play();
          state.current = next;
          onChange.current?.(next);
        }
      },
      getState: () => state.current,
    }),
    [engine, enter, reduceMotion]
  );

  // Start: typing (or a still, friendly pose under reduced motion), then greet once.
  // A layout effect, because React Three Fiber can draw a frame before passive effects run.
  const ready = useRef(false);
  useLayoutEffect(() => {
    const { work } = engine;
    engine.mixer.stopAllAction();
    started.current = false;
    warmup.current = 0;
    warmupFrames.current = 0;
    smoothFrames.current = 0;
    warmupElapsed.current = 0;
    if (reduceMotion) {
      work.idle.reset().play();
      state.current = 'idle';
    } else {
      work[workState.current].reset().play();
      state.current = workState.current;
    }
    ready.current = true;
    onChange.current?.(state.current);
    return () => {
      ready.current = false;
      engine.mixer.stopAllAction();
    };
  }, [engine, reduceMotion]);

  useEffect(
    () => () => {
      engine.mixer.uncacheRoot(rig.root);
    },
    [engine, rig]
  );

  const tmp = useMemo(
    () => ({
      head: new Quaternion(),
      parent: new Quaternion(),
      delta: new Quaternion(),
      id: new Quaternion(),
      fwd: new Vector3(),
      dir: new Vector3(),
      pos: new Vector3(),
      side: new Vector3(),
      side2: new Vector3(),
      worldBasis: new Matrix4(),
      localBasis: new Matrix4(),
    }),
    []
  );

  useFrame((_, rawDt) => {
    if (!ready.current) return;
    // Clips: cap the step so resuming after a pause doesn't jump. Timeline: real time, so a
    // slow device still greets for the intended duration.
    const dt = Math.min(rawDt, 0.1);
    const realDt = Math.min(rawDt, 1);

    if (reduceMotion) {
      // Still pose: seated, facing the viewer with a smile.
      engine.mixer.update(0);
      attention.current = 0.85;
      smile.current = 0.8;
    } else {
      // Greet once the first frames have settled (shader compilation can stall them) and the
      // canvas has faded in, so the visitor sees the whole greeting.
      if (!started.current) {
        warmup.current += realDt;
        warmupFrames.current += 1;
        if (rawDt < 0.1) smoothFrames.current += 1;
        // Normally ~0.5 s after frames run smoothly; on very slow devices, after 2.5 s regardless.
        warmupElapsed.current += rawDt;
        if ((warmup.current >= 0.5 && smoothFrames.current >= 3) || (warmupElapsed.current >= 2.5 && warmupFrames.current >= 3)) {
          started.current = true;
          if (greetOnStart) controller.greet();
        }
      }
      phaseTime.current += realDt;
      const s = state.current;
      if (s === 'turning' && phaseTime.current >= DURATION.turning) enter('waving');
      else if (s === 'waving' && phaseTime.current >= DURATION.waving) enter('returning');
      else if (s === 'returning' && phaseTime.current >= DURATION.returning) enter(workState.current);

      engine.mixer.update(dt);
      rig.tick?.(dt);

      const greeting = state.current === 'turning' || state.current === 'waving';
      attention.current = damp(attention.current, greeting ? 1 : 0, greeting ? 5 : 3, dt);
      // Smile while greeting, then ease back to the resting expression.
      smile.current = damp(smile.current, greeting ? 1 : rig.restSmile ?? 0.25, greeting ? 4 : 2.5, dt);
    }

    rig.setSmile(smile.current);
    lookAtCamera(attention.current);
    if (!reduceMotion && !salute) {
      waveClock.current += dt;
      palmToCamera(attention.current, Math.sin(waveClock.current * Math.PI * 2) * WAVE_SWAY);
    }
    rig.afterAnimate?.();
    if (!reduceMotion && salute) rig.applyGesture!('salute', attention.current);
  });

  /**
   * Sets the waving hand so its palm faces the camera flat on with the fingers up, rocking by
   * `sway` (radians) around that facing for the wave, weighted by `amount`.
   */
  function palmToCamera(amount: number, sway: number) {
    const cfg = rig.palmToViewer;
    const hand = cfg && rig.bones[cfg.bone];
    if (!cfg || !hand?.parent || amount < 0.001) return;
    hand.updateWorldMatrix(true, false);
    const toCam = tmp.dir.copy(camera.position).sub(hand.getWorldPosition(tmp.pos)).normalize();
    const up = tmp.fwd.set(0, 1, 0).addScaledVector(toCam, -toCam.y).normalize().applyAxisAngle(toCam, sway);
    tmp.worldBasis.makeBasis(toCam, up, tmp.side.crossVectors(toCam, up));
    tmp.localBasis.makeBasis(cfg.palm, cfg.fingers, tmp.side2.crossVectors(cfg.palm, cfg.fingers));
    tmp.delta.setFromRotationMatrix(tmp.worldBasis.multiply(tmp.localBasis.invert()));
    hand.getWorldQuaternion(tmp.head).slerp(tmp.delta, amount);
    hand.parent.getWorldQuaternion(tmp.parent);
    hand.quaternion.copy(tmp.parent.invert().multiply(tmp.head));
  }

  /** Rotate the head (after the clips) so it faces the camera, weighted by `amount`. */
  function lookAtCamera(amount: number) {
    if (amount < 0.001) return;
    const head = rig.bones[rig.lookBone ?? BONES.head];
    if (!head?.parent) return;
    head.updateWorldMatrix(true, false);
    head.getWorldQuaternion(tmp.head);
    head.getWorldPosition(tmp.pos);
    tmp.fwd.copy(rig.headForward).applyQuaternion(tmp.head).normalize();
    tmp.dir.copy(camera.position).sub(tmp.pos).normalize();
    tmp.delta.setFromUnitVectors(tmp.fwd, tmp.dir);
    const angle = 2 * Math.acos(Math.min(1, Math.abs(tmp.delta.w)));
    const max = rig.maxLook ?? MAX_LOOK;
    const limit = angle > max ? max / angle : 1;
    tmp.delta.copy(tmp.id.identity().slerp(tmp.delta, limit * amount));
    head.parent.getWorldQuaternion(tmp.parent);
    head.quaternion.copy(tmp.parent.invert().multiply(tmp.delta.multiply(tmp.head)));
  }

  return controller;
}
