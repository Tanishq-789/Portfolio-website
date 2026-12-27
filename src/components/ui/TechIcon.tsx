import type { TechItem } from '@/data/techStack';
import { cn } from '@/lib/utils';

/** WCAG relative luminance of a hex colour (no '#'). */
function luminance(hex: string): number {
  const [r, g, b] = [0, 2, 4].map((i) => {
    const v = parseInt(hex.slice(i, i + 2), 16) / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

/**
 * Chip surface that keeps the brand colour readable: very dark logos (GitHub, pandas…) get a light chip in
 * dark mode, and pale logos (JavaScript, Hugging Face…) get a dark chip in light mode.
 */
export function chipTone(hex: string, dark: boolean): 'light' | 'dark' {
  const l = luminance(hex);
  if (dark) return l < 0.07 ? 'light' : 'dark';
  return l > 0.3 ? 'dark' : 'light';
}

const SIZES = {
  sm: { chip: 'h-8 w-8', icon: 'h-4 w-4', text: 'text-[10px]' },
  row: { chip: 'h-10 w-10', icon: 'h-5 w-5', text: 'text-[10px]' },
  md: { chip: 'h-11 w-11 sm:h-12 sm:w-12', icon: 'h-5 w-5 sm:h-6 sm:w-6', text: 'text-xs sm:text-sm' },
};

interface TechIconProps {
  item: TechItem;
  dark: boolean;
  size?: keyof typeof SIZES;
  className?: string;
}

const TechIcon = ({ item, dark, size = 'md', className }: TechIconProps) => {
  const tone = chipTone(item.color, dark);
  const s = SIZES[size];
  return (
    <span
      aria-hidden="true"
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full border shadow-sm',
        tone === 'light'
          ? 'border-zinc-200 bg-white'
          : 'border-zinc-700/80 bg-zinc-900',
        s.chip,
        className
      )}
    >
      {item.glyph ? (
        <item.glyph className={cn(s.icon, 'text-accent')} aria-hidden="true" />
      ) : item.icon ? (
        <svg viewBox="0 0 24 24" className={s.icon} fill={`#${item.color}`} role="img">
          <path d={item.icon.path} />
        </svg>
      ) : (
        <span
          className={cn('font-mono font-bold leading-none tracking-tight', s.text)}
          style={{ color: `#${item.color}`, filter: dark && tone === 'dark' ? 'brightness(1.6)' : undefined }}
        >
          {item.monogram}
        </span>
      )}
    </span>
  );
};

export default TechIcon;
