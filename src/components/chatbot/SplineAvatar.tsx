import { useEffect, useRef, useState } from 'react';
import type { Application } from '@splinetool/runtime';

interface SplineAvatarProps {
  /** Exported scene URL (…/scene.splinecode). */
  scene: string;
  zoom?: number;
  /** Rendered until the scene is ready, and kept if it fails to load. */
  fallback: React.ReactNode;
}

const webglAvailable = () => {
  try {
    return !!document.createElement('canvas').getContext('webgl2');
  } catch {
    return false;
  }
};

/**
 * Spline scene on a small canvas. The runtime (~MBs) is imported only when this mounts,
 * global events keep the scene's look-at following the cursor anywhere on the page, and
 * rendering stops while the tab is hidden.
 */
const SplineAvatar = ({ scene, zoom = 1, fallback }: SplineAvatarProps) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'failed'>('loading');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !webglAvailable()) {
      setStatus('failed');
      return;
    }
    let app: Application | null = null;
    let cancelled = false;

    const onVisibility = () => {
      if (!app) return;
      if (document.hidden) app.stop();
      else app.play();
    };

    import('@splinetool/runtime')
      .then(async ({ Application }) => {
        if (cancelled) return;
        app = new Application(canvas, { renderer: 'webgl', htmlContentMode: 'none' });
        await app.load(scene);
        if (cancelled) return;
        app.setGlobalEvents(true);
        app.setBackgroundColor('transparent');
        app.setZoom(zoom);
        document.addEventListener('visibilitychange', onVisibility);
        setStatus('ready');
      })
      .catch(() => !cancelled && setStatus('failed'));

    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      app?.dispose();
    };
  }, [scene, zoom]);

  return (
    <span className="relative block h-full w-full">
      {status !== 'ready' && <span className="absolute inset-0 grid place-items-center">{fallback}</span>}
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`h-full w-full transition-opacity duration-500 ${status === 'ready' ? 'opacity-100' : 'opacity-0'}`}
      />
    </span>
  );
};

export default SplineAvatar;
