import { Component, Suspense, lazy, useRef, useState, type ReactNode } from 'react';
import { cn } from '@/lib/utils';

// three.js + React Three Fiber live in their own chunk, fetched after the Hero renders.
const CharacterCanvas = lazy(() => import('./CharacterCanvas'));

const webglSupported = () => {
  try {
    const canvas = document.createElement('canvas');
    return !!(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  } catch {
    return false;
  }
};

/** If the 3D chunk can't be fetched (offline, or a stale page after a deploy), keep the photo. */
class LoadBoundary extends Component<{ onError: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch() {
    this.props.onError();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

interface HeroCharacterProps {
  dark: boolean;
  reduceMotion: boolean;
  coarsePointer: boolean;
  /** Shown while the 3D scene loads, and kept if WebGL is unavailable. */
  poster: ReactNode;
  className?: string;
}

/**
 * Fixed-ratio slot for the 3D character, so the Hero never shifts while it loads.
 * The poster (the profile photo) stays until the first 3D frame is drawn.
 */
const HeroCharacter = ({ dark, reduceMotion, coarsePointer, poster, className }: HeroCharacterProps) => {
  const [supported] = useState(webglSupported);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>(supported ? 'loading' : 'failed');
  const showCanvas = supported && status !== 'failed';
  const slotRef = useRef<HTMLDivElement>(null);

  return (
    <div
      ref={slotRef}
      className={cn('relative mx-auto aspect-[4/3] w-full max-w-md lg:aspect-square lg:max-w-none', className)}
      {...(status === 'ready' && {
        role: 'img',
        'aria-label': 'Animated 3D character of Tanishq in a black blazer and gold glasses, working at a laptop in a small office',
      })}
    >
      <div
        className={cn(
          'absolute inset-0 grid place-items-center transition-opacity duration-500',
          status === 'ready' ? 'pointer-events-none opacity-0' : 'opacity-100'
        )}
        aria-hidden={status === 'ready'}
      >
        {poster}
      </div>
      {showCanvas && (
        <div
          className={cn(
            'absolute inset-0 transition-opacity duration-700',
            // Fade the scene's edges into the page instead of a hard crop.
            '[mask-image:radial-gradient(ellipse_72%_70%_at_50%_46%,black_62%,transparent_100%)]',
            status === 'ready' ? 'opacity-100' : 'opacity-0'
          )}
        >
          <LoadBoundary onError={() => setStatus('failed')}>
          <Suspense fallback={null}>
            <CharacterCanvas
              dark={dark}
              reduceMotion={reduceMotion}
              coarsePointer={coarsePointer}
              onReady={(ok) => setStatus(ok ? 'ready' : 'failed')}
              // Exposed for debugging and tests; written to the DOM directly to avoid re-renders.
              onStateChange={(state) => slotRef.current?.setAttribute('data-character-state', state)}
            />
          </Suspense>
          </LoadBoundary>
        </div>
      )}
    </div>
  );
};

export default HeroCharacter;
