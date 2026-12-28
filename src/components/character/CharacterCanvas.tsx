import { Component, Suspense, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Canvas, useThree } from '@react-three/fiber';
import { PMREMGenerator } from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import Character, { AvatarCharacter, type CharacterHandle } from './Character';
import type { OfficeAnchors } from './officeScene';
import { createOffice } from './officeScene';
import { STYLIZED_ANCHORS } from './stylizedCharacter';
import type { CharacterState } from './useCharacterAnimation';
import type { Greeting } from './rig';

/**
 * How the character greets visitors. 'salute' raises the right hand to the brow; set it to
 * 'wave' to bring back the palm wave (both are kept; nothing else needs to change).
 */
const GREETING: Greeting = 'salute';

/** Soft, neutral reflections so the gold frames and blazer read as materials, not flat colour. */
function StudioEnvironment() {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  useEffect(() => {
    const pmrem = new PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const env = pmrem.fromScene(room, 0.04).texture;
    scene.environment = env;
    scene.environmentIntensity = 0.55;
    return () => {
      scene.environment = null;
      env.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);
  return null;
}

/** The office, composed around the character from its anchors; built and disposed with the canvas. */
function Office({ anchors }: { anchors: OfficeAnchors }) {
  const office = useMemo(() => createOffice(anchors), [anchors]);
  useEffect(() => () => office.dispose(), [office]);
  return <primitive object={office.group} />;
}

/** Renders `fallback` instead of its children if they throw (e.g. the scan fails to load). */
class FallbackBoundary extends Component<{ fallback: ReactNode; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

class CanvasErrorBoundary extends Component<{ fallback: ReactNode; onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? this.props.fallback : this.props.children;
  }
}

export interface CharacterCanvasProps {
  dark: boolean;
  reduceMotion: boolean;
  coarsePointer: boolean;
  /** Called once the first frame is on screen, or with `false` if 3D is unavailable. */
  onReady: (ok: boolean) => void;
  onStateChange?: (state: CharacterState) => void;
}

/**
 * Full-size canvas for the Hero character. Renders only while the Hero is on screen and the
 * tab is visible, and greets again each time the visitor scrolls back to the Hero.
 */
const CharacterCanvas = ({ dark, reduceMotion, coarsePointer, onReady, onStateChange }: CharacterCanvasProps) => {
  const wrapRef = useRef<HTMLDivElement>(null);
  const characterRef = useRef<CharacterHandle>(null);
  const [inView, setInView] = useState(true);
  const [pageVisible, setPageVisible] = useState(() => !document.hidden);
  const leftView = useRef(false);
  const seen = useRef(false);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        setInView(entry.isIntersecting);
        if (entry.isIntersecting) {
          if (leftView.current) characterRef.current?.greet();
          leftView.current = false;
          seen.current = true;
        } else if (seen.current) {
          // Only a real exit counts; the observer's first report can be "not visible" during layout.
          leftView.current = true;
        }
      },
      { threshold: 0.25 }
    );
    io.observe(el);
    const onVisibility = () => setPageVisible(!document.hidden);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, []);

  const running = inView && pageVisible;
  // The office follows the shown character's desk and keyboard anchors.
  const [anchors, setAnchors] = useState<OfficeAnchors>(STYLIZED_ANCHORS);
  const characterProps = {
    reduceMotion,
    greeting: GREETING,
    onStateChange,
    onFirstFrame: () => onReady(true),
    onRig: (rig: { anchors: OfficeAnchors }) => setAnchors(rig.anchors),
  };

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <CanvasErrorBoundary fallback={null} onError={() => onReady(false)}>
        <Canvas
          shadows="percentage"
          frameloop={reduceMotion ? 'demand' : running ? 'always' : 'never'}
          dpr={[1, coarsePointer ? 1.5 : 2]}
          camera={{ fov: 32, position: [-0.1, 0.84, 2.6], near: 0.1, far: 20 }}
          gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
          onCreated={({ camera, gl }) => {
            camera.lookAt(0.14, 0.43, 0.15);
            gl.domElement.addEventListener('webglcontextlost', () => onReady(false), { once: true });
          }}
          aria-hidden="true"
        >
          <StudioEnvironment />
          <hemisphereLight args={['#ffffff', dark ? '#141414' : '#d6d3d1', dark ? 0.5 : 0.8]} />
          {/* Key: warm, front-right and above; the only shadow caster */}
          <directionalLight
            position={[1.6, 2.4, 2.2]}
            intensity={dark ? 2.1 : 1.9}
            color="#fff4e8"
            castShadow
            shadow-mapSize={coarsePointer ? [512, 512] : [1024, 1024]}
            shadow-camera-left={-1}
            shadow-camera-right={1}
            shadow-camera-top={1}
            shadow-camera-bottom={-1}
            shadow-camera-near={0.5}
            shadow-camera-far={6}
            shadow-bias={-0.0004}
            shadow-normalBias={0.02}
            shadow-radius={4}
          />
          {/* Warm practical light from the plant side of the desk */}
          <pointLight position={[0.9, 0.75, 0.6]} intensity={dark ? 0.9 : 0.6} distance={2.5} decay={2} color="#ffd9a8" />
          {/* Fill: neutral, front-left (a cool fill turns the black blazer blue-grey) */}
          <directionalLight position={[-2, 1, 1.5]} intensity={dark ? 0.5 : 0.75} color="#f4f1ec" />
          {/* Rim: separates the black blazer and hair from a dark page */}
          <directionalLight position={[-1.2, 1.8, -2]} intensity={dark ? 1.9 : 1.1} color="#ffffff" />
          {/* Character and office share one transform; the office is a separate component. */}
          <group rotation={[0, 0.55, 0]} position={[0.02, 0, 0]}>
            <Office anchors={anchors} />
            {/* Tanishq's rigged avatar; the stylized character stands in if it can't load. */}
            <FallbackBoundary fallback={<Character ref={characterRef} {...characterProps} />}>
              <Suspense fallback={null}>
                <AvatarCharacter ref={characterRef} {...characterProps} />
              </Suspense>
            </FallbackBoundary>
          </group>
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
};

export default CharacterCanvas;
