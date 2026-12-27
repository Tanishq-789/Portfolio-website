import { Suspense, lazy, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';

const TechLogoList = lazy(() => import('./TechLogoList'));

interface TechLogoRowProps {
  heading: string;
  /** Technology names; resolved to official logos where available. */
  names: string[];
  className?: string;
}

/**
 * "Technologies used" as a row of brand logos. Logos pop in with a stagger when scrolled into view; hovering or
 * tapping one lifts it with a brand-colour glow and shows its name beside the heading (kept inside the card,
 * so nothing is clipped). Screen readers get the names as a plain list.
 */
const TechLogoRow = ({ heading, names, className }: TechLogoRowProps) => {
  const [active, setActive] = useState<string | null>(null);

  return (
    <div className={className}>
      <div className="mb-4 flex min-h-[1.75rem] flex-wrap items-baseline gap-x-3 gap-y-1">
        <h4 className="text-lg font-semibold text-zinc-900 dark:text-white">{heading}</h4>
        <AnimatePresence mode="wait">
          {active && (
            <motion.span
              key={active}
              aria-hidden="true"
              initial={{ opacity: 0, y: 4 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -4 }}
              transition={{ duration: 0.15 }}
              className="text-sm font-medium text-accent"
            >
              {active}
            </motion.span>
          )}
        </AnimatePresence>
      </div>

      <Suspense fallback={<div className="h-10" aria-hidden="true" />}>
        <TechLogoList names={names} onActiveChange={setActive} />
      </Suspense>
    </div>
  );
};

export default TechLogoRow;
