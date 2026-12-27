import { motion, type Variants } from 'motion/react';
import { resolveTech } from '@/data/techCatalog';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import TechIcon from './TechIcon';

const list: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.045, delayChildren: 0.05 } },
};

const chip: Variants = {
  hidden: { opacity: 0, scale: 0.6, y: 10 },
  show: { opacity: 1, scale: 1, y: 0, transition: { type: 'spring', stiffness: 420, damping: 24 } },
};

interface TechLogoListProps {
  names: string[];
  onActiveChange: (update: (current: string | null) => string | null) => void;
}

/** Loaded lazily by TechLogoRow so the brand-icon data stays out of the initial bundle. */
const TechLogoList = ({ names, onActiveChange }: TechLogoListProps) => {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const items = names.map(resolveTech);
  const show = (name: string) => onActiveChange(() => name);
  const hide = (name: string) => onActiveChange((a) => (a === name ? null : a));

  return (
    <motion.ul
      variants={list}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, margin: '-40px' }}
      className="flex flex-wrap gap-2.5"
    >
      {items.map((item) => (
        <motion.li
          key={item.name}
          variants={chip}
          // tabIndex -1: tap/click can focus it (shows the name on touch) without adding tab stops.
          tabIndex={-1}
          onPointerEnter={() => show(item.name)}
          onPointerLeave={() => hide(item.name)}
          onFocus={() => show(item.name)}
          onBlur={() => hide(item.name)}
          className="group relative isolate cursor-default rounded-full outline-none"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-1 -z-10 rounded-full opacity-0 blur-md transition-opacity duration-300 group-hover:opacity-60 group-focus:opacity-60"
            style={{ backgroundColor: `#${item.color}` }}
          />
          <TechIcon
            item={item}
            dark={dark}
            size="row"
            className={cn(
              'transition-transform duration-200 ease-out',
              'group-hover:-translate-y-1 group-hover:scale-110 group-focus:-translate-y-1 group-focus:scale-110'
            )}
          />
          <span className="sr-only">{item.name}</span>
        </motion.li>
      ))}
    </motion.ul>
  );
};

export default TechLogoList;
