import { forwardRef, useCallback, useEffect, useImperativeHandle, useMemo, useRef } from 'react';
import { useFrame, useLoader, type ThreeElements } from '@react-three/fiber';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import type { CharacterRig, Greeting } from './rig';
import { AVATAR_URL, createAvatarRig } from './avatarRig';
import { createStylizedCharacter } from './stylizedCharacter';
import { useCharacterAnimation, type CharacterController, type CharacterState } from './useCharacterAnimation';

export type CharacterHandle = CharacterController;

type CharacterProps = Omit<ThreeElements['group'], 'ref'> & {
  reduceMotion: boolean;
  /**
   * Builds the rig. Defaults to the stylized character; AvatarCharacter passes one driving
   * Tanishq's rigged avatar. Any rig matching CharacterRig works with the controller.
   */
  createRig?: () => CharacterRig;
  onStateChange?: (state: CharacterState) => void;
  /** Called once, after the character's first frame has rendered. */
  onFirstFrame?: () => void;
  /** Receives the rig once built (e.g. so the office can use its anchors). */
  onRig?: (rig: CharacterRig) => void;
  /** How the character greets the viewer (default 'wave'). */
  greeting?: Greeting;
};

/**
 * The character only: no desk, chair or room, so the office scene can be composed around it
 * using `rig.anchors`. Clicking or tapping it triggers a greeting.
 */
const Character = forwardRef<CharacterHandle, CharacterProps>(function Character(
  { reduceMotion, createRig = createStylizedCharacter, onStateChange, onFirstFrame, onRig, greeting, ...group },
  ref
) {
  const rig = useMemo(() => createRig(), [createRig]);
  useEffect(() => () => rig.dispose(), [rig]);
  const reportRig = useRef(onRig);
  reportRig.current = onRig;
  useEffect(() => reportRig.current?.(rig), [rig]);

  const firstFrame = useRef(onFirstFrame);
  firstFrame.current = onFirstFrame;
  const shown = useRef(false);
  useFrame(() => {
    if (shown.current) return;
    shown.current = true;
    requestAnimationFrame(() => firstFrame.current?.());
  });

  const controller = useCharacterAnimation(rig, { reduceMotion, onStateChange, greeting });
  useImperativeHandle(ref, () => controller, [controller]);

  return (
    <group {...group}>
      <primitive object={rig.root} />
      {/* One invisible hit box instead of raycasting hundreds of small meshes. */}
      <mesh
        position={[0, 0.48, 0.12]}
        onClick={(e) => {
          e.stopPropagation();
          controller.greet();
        }}
        onPointerOver={() => (document.body.style.cursor = 'pointer')}
        onPointerOut={() => (document.body.style.cursor = '')}
      >
        <boxGeometry args={[0.62, 0.95, 0.6]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} colorWrite={false} />
      </mesh>
    </group>
  );
});

export default Character;

type AvatarCharacterProps = Omit<CharacterProps, 'createRig'>;

/**
 * Tanishq's rigged full-body avatar (public/models/tanishq-avatar.glb, ~3.3 MB, meshopt-
 * compressed), animated by retargeting the seated clips (see avatarRig.ts). Suspends while
 * the model loads.
 */
export const AvatarCharacter = forwardRef<CharacterHandle, AvatarCharacterProps>(function AvatarCharacter(props, ref) {
  const gltf = useLoader(GLTFLoader, AVATAR_URL, (loader) => {
    (loader as GLTFLoader).setMeshoptDecoder(MeshoptDecoder);
  });
  const createRig = useCallback(() => createAvatarRig(gltf.scene), [gltf]);
  return <Character ref={ref} createRig={createRig} {...props} />;
});
