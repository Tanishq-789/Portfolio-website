import { useRef } from 'react';
import { motion, useReducedMotion, useScroll } from 'motion/react';
import { cn } from '@/lib/utils';

export interface Milestone {
  date: string;
  title: string;
  detail?: string;
  current?: boolean;
}

/**
 * Compact vertical timeline. An accent line fills as the list scrolls through the viewport
 * (idea borrowed from Aceternity's Timeline, sized for one-line milestones); static with reduced motion.
 */
const MilestoneTimeline = ({ items, className }: { items: Milestone[]; className?: string }) => {
  const ref = useRef<HTMLOListElement>(null);
  const reduceMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 85%', 'end 55%'] });

  return (
    <ol ref={ref} className={cn('relative', className)}>
      {/* Rail + progress */}
      <span aria-hidden="true" className="absolute left-[5px] top-2 bottom-2 w-px bg-zinc-200 dark:bg-zinc-800" />
      <motion.span
        aria-hidden="true"
        className="absolute left-[5px] top-2 bottom-2 w-px origin-top bg-accent"
        style={{ scaleY: reduceMotion ? 1 : scrollYProgress }}
      />

      {items.map((item) => (
        <li key={`${item.date}-${item.title}`} className="relative pb-6 pl-8 last:pb-0">
          <span
            aria-hidden="true"
            className={cn(
              'absolute left-0 top-1.5 h-[11px] w-[11px] rounded-full border-2',
              item.current
                ? 'border-accent bg-accent shadow-[0_0_0_4px_rgb(var(--accent)/0.15)]'
                : 'border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-950'
            )}
          />
          <p className="font-mono text-xs uppercase tracking-[0.15em] text-zinc-500 dark:text-zinc-400">
            {item.date}
          </p>
          <p className="mt-1 font-semibold text-zinc-900 dark:text-white">
            {item.title}
            {item.current && (
              <span className="ml-2 inline-flex translate-y-[-1px] items-center rounded-full bg-emerald-100 px-2 py-0.5 align-middle text-[11px] font-medium text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300">
                Now
              </span>
            )}
          </p>
          {item.detail && <p className="mt-0.5 text-sm text-zinc-600 dark:text-zinc-400">{item.detail}</p>}
        </li>
      ))}
    </ol>
  );
};

export default MilestoneTimeline;
