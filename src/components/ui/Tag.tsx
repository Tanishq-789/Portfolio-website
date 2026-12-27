import type { ReactNode } from 'react';
import { cn } from '@/lib/utils';

const Tag = ({ children, className }: { children: ReactNode; className?: string }) => (
  <span
    className={cn(
      'inline-flex items-center rounded-full border border-zinc-200 bg-zinc-50 px-3 py-1 text-sm font-medium text-zinc-700',
      'dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300',
      className
    )}
  >
    {children}
  </span>
);

export default Tag;
