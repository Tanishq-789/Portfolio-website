import { useCallback, useState } from 'react';
import { Globe2, List, MousePointer2 } from 'lucide-react';
import { techCategories, techStack, type TechCategory, type TechItem } from '@/data/techStack';
import { useTheme } from '@/context/ThemeContext';
import { cn } from '@/lib/utils';
import TechGlobe from './ui/TechGlobe';
import TechIcon from './ui/TechIcon';

type View = 'globe' | 'list';

/** Low-power devices start on the list; everyone can switch. */
function preferList(): boolean {
  if (typeof window === 'undefined') return false;
  const nav = navigator as Navigator & { deviceMemory?: number };
  const lowMemory = nav.deviceMemory !== undefined && nav.deviceMemory <= 2;
  const fewCores = nav.hardwareConcurrency !== undefined && nav.hardwareConcurrency <= 2;
  return lowMemory || fewCores;
}

const categoryLabel = (id: TechCategory) => techCategories.find((c) => c.id === id)?.label ?? id;

const TechList = ({ highlight, dark }: { highlight: TechCategory | null; dark: boolean }) => (
  <div className="grid gap-6 sm:grid-cols-2">
    {techCategories.map((cat) => {
      const items = techStack.filter((t) => t.category === cat.id);
      const dimmed = highlight !== null && highlight !== cat.id;
      return (
        <section
          key={cat.id}
          aria-label={cat.label}
          className={cn('transition-opacity duration-300', dimmed && 'opacity-30')}
        >
          <h3 className="mb-3 font-mono text-xs uppercase tracking-[0.2em] text-zinc-500 dark:text-zinc-400">
            {cat.label}
          </h3>
          <ul className="flex flex-wrap gap-2">
            {items.map((item) => (
              <li
                key={item.name}
                className="flex items-center gap-2 rounded-full border border-zinc-200 bg-white py-1 pl-1 pr-3 text-sm font-medium text-zinc-800 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200"
              >
                <TechIcon item={item} dark={dark} size="sm" />
                {item.name}
              </li>
            ))}
          </ul>
        </section>
      );
    })}
  </div>
);

const TechStackExplorer = () => {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const [view, setView] = useState<View>(() => (preferList() ? 'list' : 'globe'));
  const [selected, setSelected] = useState<TechCategory | null>(null);
  const [preview, setPreview] = useState<TechCategory | null>(null);
  const [activeItem, setActiveItem] = useState<TechItem | null>(null);
  const highlight = preview ?? selected;

  const handleUnsupported = useCallback(() => setView('list'), []);

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] lg:gap-12">
      {/* Controls */}
      <div className="order-2 lg:order-1">
        <p className="mb-3 text-sm font-medium text-zinc-500 dark:text-zinc-400">Filter by category</p>
        <div role="group" aria-label="Filter technologies by category" className="flex flex-wrap gap-2">
          {techCategories.map((cat) => {
            const count = techStack.filter((t) => t.category === cat.id).length;
            const pressed = selected === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                aria-pressed={pressed}
                onClick={() => setSelected(pressed ? null : cat.id)}
                onPointerEnter={(e) => e.pointerType === 'mouse' && setPreview(cat.id)}
                onPointerLeave={() => setPreview(null)}
                className={cn(
                  'inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors',
                  pressed
                    ? 'border-accent bg-accent/10 text-accent'
                    : 'border-zinc-200 text-zinc-700 hover:border-zinc-300 hover:text-zinc-950 dark:border-zinc-800 dark:text-zinc-300 dark:hover:border-zinc-700 dark:hover:text-white'
                )}
              >
                {cat.label}
                <span
                  className={cn(
                    'rounded-full px-1.5 text-xs tabular-nums',
                    pressed ? 'bg-accent/15' : 'bg-zinc-100 text-zinc-500 dark:bg-zinc-800 dark:text-zinc-400'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Readout: announces the item in focus for screen readers and touch users */}
        <div
          aria-live="polite"
          className="mt-8 flex min-h-[4.5rem] items-center gap-4 rounded-2xl border border-zinc-200 bg-white/60 p-4 dark:border-zinc-800 dark:bg-zinc-900/40"
        >
          {activeItem && view === 'globe' ? (
            <>
              <TechIcon item={activeItem} dark={dark} />
              <div>
                <p className="font-semibold text-zinc-900 dark:text-white">{activeItem.name}</p>
                <p className="text-sm text-zinc-600 dark:text-zinc-400">{categoryLabel(activeItem.category)}</p>
              </div>
            </>
          ) : (
            <p className="flex items-center gap-3 text-sm text-zinc-600 dark:text-zinc-400">
              <MousePointer2 className="h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
              {view === 'globe'
                ? `${techStack.length} technologies. Drag to rotate; hover, tap or tab to an icon to see its name.`
                : `${techStack.length} technologies, grouped by category.`}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => setView(view === 'globe' ? 'list' : 'globe')}
          className="mt-4 inline-flex items-center gap-2 rounded-full px-1 py-1 text-sm font-medium text-zinc-600 transition-colors hover:text-accent dark:text-zinc-400"
        >
          {view === 'globe' ? (
            <>
              <List className="h-4 w-4" aria-hidden="true" /> View as list
            </>
          ) : (
            <>
              <Globe2 className="h-4 w-4" aria-hidden="true" /> View as globe
            </>
          )}
        </button>
      </div>

      {/* Visual */}
      <div className="order-1 lg:order-2">
        {view === 'globe' ? (
          <TechGlobe
            items={techStack}
            highlightCategory={highlight}
            focusCategory={selected}
            onActiveChange={setActiveItem}
            onUnsupported={handleUnsupported}
          />
        ) : (
          <TechList highlight={highlight} dark={dark} />
        )}
      </div>
    </div>
  );
};

export default TechStackExplorer;
