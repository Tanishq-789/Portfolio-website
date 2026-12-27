import { useEffect, useMemo, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react';
import { useReducedMotion } from 'motion/react';
import type { TechCategory, TechItem } from '@/data/techStack';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import TechIcon from './TechIcon';

/*
 * Lightweight "3D" globe: a 2D canvas draws the dotted, lit sphere; the items are real <button>s moved with
 * CSS transforms, so logos stay crisp and labels, focus and screen readers work natively. No WebGL.
 */

type Vec3 = [number, number, number];

interface TechGlobeProps {
  items: TechItem[];
  /** Items outside this category are dimmed. */
  highlightCategory?: TechCategory | null;
  /** When this changes to a category, the globe turns that group to face the viewer. */
  focusCategory?: TechCategory | null;
  /** Called with the hovered / focused / tapped item (or null). */
  onActiveChange?: (item: TechItem | null) => void;
  /** Called if the canvas can't be created, so the parent can switch to a fallback. */
  onUnsupported?: () => void;
  /** Maximum rendered size in px (the globe is square and shrinks to fit its container). */
  maxSize?: number;
  className?: string;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const AUTO_SPEED = (Math.PI * 2) / 40; // one turn per 40s
const CAMERA = 4; // perspective distance, in globe radii
const PITCH_LIMIT = 1.1;
const LIGHT: Vec3 = (() => {
  const v: Vec3 = [-0.45, 0.55, 0.7];
  const n = Math.hypot(...v);
  return [v[0] / n, v[1] / n, v[2] / n];
})();

/** Evenly spread points on a unit sphere. */
function fibonacciSphere(count: number): Vec3[] {
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - ((i + 0.5) / count) * 2;
    const r = Math.sqrt(1 - y * y);
    const phi = i * GOLDEN_ANGLE;
    return [Math.cos(phi) * r, y, Math.sin(phi) * r];
  });
}

/** Yaw around Y, then pitch around X. Returns view-space coordinates (+z faces the viewer). */
function rotate([x, y, z]: Vec3, cosA: number, sinA: number, cosB: number, sinB: number): Vec3 {
  const x1 = x * cosA + z * sinA;
  const z1 = -x * sinA + z * cosA;
  return [x1, y * cosB - z1 * sinB, y * sinB + z1 * cosB];
}

const wrapAngle = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

const TechGlobe = ({
  items,
  highlightCategory = null,
  focusCategory = null,
  onActiveChange,
  onUnsupported,
  maxSize = 560,
  className,
}: TechGlobeProps) => {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const reduceMotion = useReducedMotion() ?? false;

  const wrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const buttonRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [size, setSize] = useState(0);
  const [active, setActive] = useState<number | null>(null);
  const [focusIndex, setFocusIndex] = useState(0);

  const itemPoints = useMemo(() => fibonacciSphere(items.length), [items.length]);

  // Mutable animation state lives in refs so the render loop never waits on React.
  const motion = useRef({
    yaw: 0.5,
    pitch: -0.22,
    yawVel: 0,
    pitchVel: 0,
    target: null as null | { yaw: number; pitch: number },
    hovering: false,
    focused: false,
    visible: true,
    pointer: null as null | { id: number; x: number; y: number; t: number; type: string; dragging: boolean },
    suppressClick: false,
  });
  const live = useRef({ dark, reduceMotion, highlightCategory, active, size });
  live.current = { dark, reduceMotion, highlightCategory, active, size };
  const wakeRef = useRef<() => void>(() => {});
  const onUnsupportedRef = useRef(onUnsupported);
  onUnsupportedRef.current = onUnsupported;

  const setActiveItem = (index: number | null) => {
    setActive(index);
    onActiveChange?.(index === null ? null : items[index]);
  };

  /** Rotate so a direction on the sphere faces the viewer. */
  const faceDirection = ([x, y, z]: Vec3) => {
    const yaw = Math.atan2(-x, z);
    const pitch = clamp(Math.atan2(y, Math.hypot(x, z)), -PITCH_LIMIT, PITCH_LIMIT);
    const m = motion.current;
    m.yawVel = 0;
    m.pitchVel = 0;
    if (live.current.reduceMotion) {
      m.yaw = yaw;
      m.pitch = pitch;
      m.target = null;
    } else {
      m.target = { yaw, pitch };
    }
    wakeRef.current();
  };
  const bringToFront = (index: number) => faceDirection(itemPoints[index]);

  // Size: square, fits the container, capped at maxSize.
  useEffect(() => {
    const wrap = wrapRef.current;
    if (!wrap) return;
    const ro = new ResizeObserver(([entry]) => setSize(Math.floor(Math.min(entry.contentRect.width, maxSize))));
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [maxSize]);

  // Render loop.
  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap || size === 0) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      onUnsupportedRef.current?.();
      return;
    }

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(size * dpr);
    canvas.height = Math.round(size * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const dots = fibonacciSphere(size < 420 ? 360 : 720);
    const ring = (fn: (t: number) => Vec3) => Array.from({ length: 121 }, (_, i) => fn((i / 120) * Math.PI * 2));
    const rings: Vec3[][] = [
      ring((t) => [Math.cos(t), 0, Math.sin(t)]), // equator
      ring((t) => [Math.cos(t), Math.sin(t), 0]), // meridian
      ring((t) => [Math.cos(t) * 0.82, 0.57, Math.sin(t) * 0.82]), // ~35°N
      ring((t) => [Math.cos(t) * 0.82, -0.57, Math.sin(t) * 0.82]), // ~35°S
    ];
    const lastStyle: { transform: string; opacity: string; z: string; back: string }[] = [];

    let raf = 0;
    let last = performance.now();
    let alive = true;

    const render = () => {
      const m = motion.current;
      const { dark: isDark, highlightCategory: hl, active: act } = live.current;
      const c = size / 2;
      const R = (c - 30) / 1.1; // dotted sphere radius
      const RI = R * 1.1; // icons float just above the surface
      const cosA = Math.cos(m.yaw);
      const sinA = Math.sin(m.yaw);
      const cosB = Math.cos(m.pitch);
      const sinB = Math.sin(m.pitch);
      const base = isDark ? '161,161,170' : '113,113,122';
      const lit = isDark ? '34,211,238' : '14,116,144';

      ctx.clearRect(0, 0, size, size);

      // Sphere body: soft lit gradient for volume.
      const body = ctx.createRadialGradient(c - R * 0.35, c - R * 0.4, R * 0.1, c, c, R * 1.02);
      if (isDark) {
        body.addColorStop(0, 'rgba(34,211,238,0.10)');
        body.addColorStop(0.55, 'rgba(39,39,42,0.35)');
        body.addColorStop(1, 'rgba(9,9,11,0.0)');
      } else {
        body.addColorStop(0, 'rgba(255,255,255,0.9)');
        body.addColorStop(0.6, 'rgba(228,228,231,0.45)');
        body.addColorStop(1, 'rgba(228,228,231,0.0)');
      }
      ctx.fillStyle = body;
      ctx.beginPath();
      ctx.arc(c, c, R * 1.02, 0, Math.PI * 2);
      ctx.fill();

      // Latitude / meridian lines: faint behind, a touch stronger in front.
      ctx.lineWidth = 1;
      for (const pts of rings) {
        const front = new Path2D();
        const back = new Path2D();
        let prev: { x: number; y: number; z: number } | null = null;
        for (const p of pts) {
          const [x, y, z] = rotate(p, cosA, sinA, cosB, sinB);
          const s = CAMERA / (CAMERA - z * 0.96);
          const cur = { x: c + x * R * 0.96 * s, y: c - y * R * 0.96 * s, z };
          if (prev) {
            const path = (prev.z + cur.z) / 2 >= 0 ? front : back;
            path.moveTo(prev.x, prev.y);
            path.lineTo(cur.x, cur.y);
          }
          prev = cur;
        }
        ctx.strokeStyle = `rgba(${base},${isDark ? 0.07 : 0.12})`;
        ctx.stroke(back);
        ctx.strokeStyle = `rgba(${lit},${isDark ? 0.22 : 0.25})`;
        ctx.stroke(front);
      }

      // Dots, bucketed by alpha so we issue a handful of fills instead of hundreds.
      const BUCKETS = 8;
      const paths = Array.from({ length: BUCKETS * 2 }, () => new Path2D());
      for (const p of dots) {
        const [x, y, z] = rotate(p, cosA, sinA, cosB, sinB);
        const s = CAMERA / (CAMERA - z);
        const sx = c + x * R * s;
        const sy = c - y * R * s;
        const light = Math.max(0, x * LIGHT[0] + y * LIGHT[1] + z * LIGHT[2]);
        const alpha = z < 0 ? 0.06 + 0.1 * (1 + z) : 0.22 + 0.7 * light;
        const bucket = Math.min(BUCKETS - 1, Math.floor(alpha * BUCKETS));
        const useLit = z > 0 && light > 0.62;
        const r = (z < 0 ? 0.8 : 1.1 + light * 0.6) * s;
        paths[bucket + (useLit ? BUCKETS : 0)].rect(sx - r / 2, sy - r / 2, r, r);
      }
      for (let i = 0; i < paths.length; i++) {
        const isLit = i >= BUCKETS;
        const a = ((i % BUCKETS) + 0.5) / BUCKETS;
        ctx.fillStyle = `rgba(${isLit ? lit : base},${a.toFixed(3)})`;
        ctx.fill(paths[i]);
      }

      // Icons: position real DOM buttons; only touch styles that changed.
      for (let i = 0; i < itemPoints.length; i++) {
        const el = buttonRefs.current[i];
        if (!el) continue;
        const [x, y, z] = rotate(itemPoints[i], cosA, sinA, cosB, sinB);
        const s = CAMERA / (CAMERA - z);
        const depth = (z + 1) / 2; // 0 back … 1 front
        const isActive = act === i;
        const dimmed = hl !== null && items[i].category !== hl;
        const scale = (0.55 + 0.45 * depth) * (isActive ? 1.22 : 1);
        const highlighted = hl !== null && !dimmed;
        let opacity = 0.12 + 0.88 * depth ** 1.6;
        if (dimmed) opacity *= 0.22;
        if (highlighted) opacity = Math.max(opacity, 0.5);
        if (isActive) opacity = 1;

        const transform = `translate3d(${(x * RI * s).toFixed(1)}px,${(-y * RI * s).toFixed(1)}px,0) scale(${scale.toFixed(3)})`;
        const o = opacity.toFixed(3);
        const zi = String(isActive ? 1000 : Math.round(depth * 100));
        const back = z < -0.2 && !isActive && !highlighted ? 'true' : 'false';
        const prev = lastStyle[i];
        if (!prev || prev.transform !== transform) el.style.transform = transform;
        if (!prev || prev.opacity !== o) el.style.opacity = o;
        if (!prev || prev.z !== zi) el.style.zIndex = zi;
        if (!prev || prev.back !== back) el.dataset.back = back;
        lastStyle[i] = { transform, opacity: o, z: zi, back };
      }
    };

    const tick = (now: number) => {
      raf = 0;
      if (!alive) return;
      const m = motion.current;
      const reduce = live.current.reduceMotion;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const dragging = !!m.pointer?.dragging;

      if (m.target) {
        const k = 1 - Math.exp(-dt * 7);
        const dy = wrapAngle(m.target.yaw - m.yaw);
        const dp = m.target.pitch - m.pitch;
        m.yaw += dy * k;
        m.pitch += dp * k;
        if (Math.abs(dy) < 0.001 && Math.abs(dp) < 0.001) {
          m.yaw = m.target.yaw;
          m.pitch = m.target.pitch;
          m.target = null;
        }
      } else if (!dragging) {
        const paused = m.hovering || m.focused || reduce;
        const goal = paused ? 0 : AUTO_SPEED;
        if (reduce) m.yawVel = 0;
        else {
          const rate = paused ? 10 : Math.abs(m.yawVel) > AUTO_SPEED ? 2.5 : 1.5;
          m.yawVel += (goal - m.yawVel) * (1 - Math.exp(-dt * rate));
        }
        m.yaw += m.yawVel * dt;
        m.pitch = clamp(m.pitch + m.pitchVel * dt, -PITCH_LIMIT, PITCH_LIMIT);
        m.pitchVel = reduce ? 0 : m.pitchVel * Math.exp(-dt * 4);
      }
      m.yaw = wrapAngle(m.yaw);

      render();

      const autoRotating = !reduce && !m.hovering && !m.focused;
      const moving = Math.abs(m.yawVel) > 0.0005 || Math.abs(m.pitchVel) > 0.0005;
      if (m.visible && !document.hidden && (m.target || dragging || moving || autoRotating)) {
        raf = requestAnimationFrame(tick);
      }
    };

    const wake = () => {
      if (raf || !alive) return;
      last = performance.now();
      raf = requestAnimationFrame(tick);
    };
    wakeRef.current = wake;

    const io = new IntersectionObserver(([entry]) => {
      motion.current.visible = entry.isIntersecting;
      if (entry.isIntersecting) wake();
    });
    io.observe(wrap);
    const onVisibility = () => !document.hidden && wake();
    document.addEventListener('visibilitychange', onVisibility);

    render();
    wake();

    return () => {
      alive = false;
      cancelAnimationFrame(raf);
      io.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      wakeRef.current = () => {};
    };
  }, [size, itemPoints, items]);

  // Turn a newly selected category toward the viewer (centroid of its items).
  useEffect(() => {
    if (!focusCategory) return;
    const sum: Vec3 = [0, 0, 0];
    items.forEach((item, i) => {
      if (item.category !== focusCategory) return;
      sum[0] += itemPoints[i][0];
      sum[1] += itemPoints[i][1];
      sum[2] += itemPoints[i][2];
    });
    if (Math.hypot(...sum) > 1e-6) faceDirection(sum);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [focusCategory]);

  // Re-render when theme, highlight, active item or motion preference change.
  useEffect(() => {
    wakeRef.current();
  }, [dark, highlightCategory, active, reduceMotion]);

  /* ---------- Pointer: drag to rotate (horizontal on touch, so vertical swipes still scroll) ---------- */

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    motion.current.pointer = { id: e.pointerId, x: e.clientX, y: e.clientY, t: performance.now(), type: e.pointerType, dragging: false };
  };

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    const p = m.pointer;
    if (!p || p.id !== e.pointerId) return;
    const dx = e.clientX - p.x;
    const dy = e.clientY - p.y;
    if (!p.dragging) {
      if (Math.hypot(dx, dy) < 6) return;
      p.dragging = true;
      m.target = null;
      wrapRef.current?.setPointerCapture(e.pointerId);
    }
    const now = performance.now();
    const dt = Math.max(0.008, (now - p.t) / 1000);
    const radius = Math.max(80, size / 2.4);
    const dYaw = dx / radius;
    const dPitch = p.type === 'touch' ? 0 : dy / radius;
    m.yaw += dYaw;
    m.pitch = clamp(m.pitch + dPitch, -PITCH_LIMIT, PITCH_LIMIT);
    m.yawVel = m.yawVel * 0.6 + (dYaw / dt) * 0.4;
    m.pitchVel = m.pitchVel * 0.6 + (dPitch / dt) * 0.4;
    p.x = e.clientX;
    p.y = e.clientY;
    p.t = now;
    wakeRef.current();
  };

  const endPointer = (e: PointerEvent<HTMLDivElement>) => {
    const m = motion.current;
    const p = m.pointer;
    if (!p || p.id !== e.pointerId) return;
    if (p.dragging) {
      m.suppressClick = true;
      setTimeout(() => (motion.current.suppressClick = false), 0);
      // A drag that ended in a pause shouldn't fling.
      if (performance.now() - p.t > 80) {
        m.yawVel = 0;
        m.pitchVel = 0;
      }
      if (live.current.reduceMotion) {
        m.yawVel = 0;
        m.pitchVel = 0;
      }
      if (wrapRef.current?.hasPointerCapture(e.pointerId)) wrapRef.current.releasePointerCapture(e.pointerId);
    }
    m.pointer = null;
    wakeRef.current();
  };

  /* ---------- Items: hover, click/tap, roving keyboard focus ---------- */

  const focusItem = (index: number) => {
    const next = (index + items.length) % items.length;
    setFocusIndex(next);
    buttonRefs.current[next]?.focus();
  };

  const onItemKeyDown = (e: KeyboardEvent<HTMLButtonElement>, index: number) => {
    switch (e.key) {
      case 'ArrowRight':
      case 'ArrowDown':
        e.preventDefault();
        focusItem(index + 1);
        break;
      case 'ArrowLeft':
      case 'ArrowUp':
        e.preventDefault();
        focusItem(index - 1);
        break;
      case 'Home':
        e.preventDefault();
        focusItem(0);
        break;
      case 'End':
        e.preventDefault();
        focusItem(items.length - 1);
        break;
      case 'Escape':
        e.currentTarget.blur();
        break;
    }
  };

  return (
    <div className={cn('relative mx-auto w-full', className)} style={{ maxWidth: maxSize }}>
      {/* Halo + ground shadow */}
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute inset-[6%] rounded-full blur-2xl',
          dark
            ? 'bg-[radial-gradient(circle_at_38%_34%,rgba(34,211,238,0.16),transparent_58%),radial-gradient(circle_at_66%_70%,rgba(99,102,241,0.16),transparent_60%)]'
            : 'bg-[radial-gradient(circle_at_38%_34%,rgba(34,211,238,0.18),transparent_58%),radial-gradient(circle_at_66%_70%,rgba(99,102,241,0.12),transparent_60%)]'
        )}
      />
      <div
        aria-hidden="true"
        className={cn(
          'pointer-events-none absolute -bottom-2 left-1/2 h-8 w-1/2 -translate-x-1/2 rounded-[100%] blur-xl',
          dark ? 'bg-black/60' : 'bg-zinc-400/30'
        )}
      />

      <div
        ref={wrapRef}
        role="group"
        aria-roledescription="interactive globe"
        aria-label="Technologies I work with. Drag to rotate. Use the arrow keys to move between technologies."
        className="relative aspect-square w-full cursor-grab touch-pan-y select-none active:cursor-grabbing"
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={endPointer}
        onPointerCancel={endPointer}
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          style={{ width: size, height: size }}
        />

        {items.map((item, i) => (
          <button
            key={item.name}
            ref={(el) => {
              buttonRefs.current[i] = el;
            }}
            type="button"
            tabIndex={i === focusIndex ? 0 : -1}
            aria-label={`${item.name}, ${item.category}`}
            data-active={active === i}
            className={cn(
              'group absolute left-1/2 top-1/2 -ml-[22px] -mt-[22px] rounded-full will-change-transform sm:-ml-6 sm:-mt-6',
              'transition-[filter] duration-300 data-[back=true]:pointer-events-none data-[back=true]:blur-[1.5px]',
              'focus-visible:outline-none'
            )}
            style={{ opacity: 0 }}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'mouse') return;
              motion.current.hovering = true;
              setActiveItem(i);
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'mouse') return;
              motion.current.hovering = false;
              if (document.activeElement !== buttonRefs.current[i]) setActiveItem(null);
              wakeRef.current();
            }}
            onFocus={() => {
              motion.current.focused = true;
              setFocusIndex(i);
              setActiveItem(i);
              bringToFront(i);
            }}
            onBlur={() => {
              motion.current.focused = false;
              setActiveItem(null);
              wakeRef.current();
            }}
            onClick={(e) => {
              if (motion.current.suppressClick) return;
              e.currentTarget.focus();
              setActiveItem(i);
              bringToFront(i);
            }}
            onKeyDown={(e) => onItemKeyDown(e, i)}
          >
            <TechIcon
              item={item}
              dark={dark}
              className={cn(
                'transition-shadow duration-300',
                'group-focus-visible:ring-2 group-focus-visible:ring-accent group-focus-visible:ring-offset-2 group-focus-visible:ring-offset-transparent'
              )}
            />
            {/* Brand-colour glow on hover / active */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 -z-10 rounded-full opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-70 group-data-[active=true]:opacity-70"
              style={{ backgroundColor: `#${item.color}` }}
            />
            {/* Label */}
            <span
              aria-hidden="true"
              className={cn(
                'pointer-events-none absolute left-1/2 top-full mt-2 -translate-x-1/2 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-medium shadow-sm',
                'opacity-0 transition-opacity duration-200 group-hover:opacity-100 group-data-[active=true]:opacity-100',
                dark ? 'border-zinc-700 bg-zinc-900/95 text-zinc-100' : 'border-zinc-200 bg-white/95 text-zinc-800'
              )}
            >
              {item.name}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default TechGlobe;
