import { Suspense, lazy, useEffect, useId, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'motion/react';
import { Bot, RotateCcw, Send, X } from 'lucide-react';
import { createBot, type ChatLink } from '@/lib/chatbotEngine';
import { FALLBACK, GREETING, INTENTS } from '@/data/chatbotKnowledge';
import { cn } from '@/lib/utils';

const SplineAvatar = lazy(() => import('./SplineAvatar'));

/**
 * Exported Spline scene for the launcher (Spline → Export → Code → copy the
 * `…/scene.splinecode` URL, or download it into /public and use its path).
 * Empty: the launcher shows the plain icon.
 */
const AVATAR_SCENE = '';

/** CC BY 4.0 requires crediting the scene's creator wherever it is shown. */
const AVATAR_CREDIT = {
  title: 'Interactive cat',
  author: '@gabrielaraipan',
  href: 'https://community.spline.design/file/9b05cac8-82cd-4c69-9137-8bc649af4a9f',
};

interface Message {
  id: number;
  from: 'bot' | 'user';
  text: string;
  links?: ChatLink[];
  suggestions?: string[];
}

const greetingMessage = (): Message => ({ id: 0, from: 'bot', ...GREETING });

/** Wait for the page to settle before pulling in the multi-MB 3D runtime. */
function useIdleReady() {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    let idle = 0;
    const go = () => {
      idle = window.requestIdleCallback
        ? window.requestIdleCallback(() => setReady(true), { timeout: 4000 })
        : window.setTimeout(() => setReady(true), 1500);
    };
    if (document.readyState === 'complete') go();
    else window.addEventListener('load', go, { once: true });
    return () => {
      window.removeEventListener('load', go);
      if (window.cancelIdleCallback) window.cancelIdleCallback(idle);
      else window.clearTimeout(idle);
    };
  }, []);
  return ready;
}

const LauncherIcon = () => <Bot className="h-7 w-7 text-accent" aria-hidden="true" />;

const ChatWidget = () => {
  const reduceMotion = useReducedMotion();
  const idleReady = useIdleReady();
  const reply = useMemo(() => createBot(INTENTS, FALLBACK), []);
  const panelId = useId();

  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>(() => [greetingMessage()]);
  const [draft, setDraft] = useState('');
  const [typing, setTyping] = useState(false);

  const nextId = useRef(1);
  const replyTimer = useRef<number>();
  const logRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const launcherRef = useRef<HTMLButtonElement>(null);
  const wasOpen = useRef(false);

  const showAvatar = !!AVATAR_SCENE && idleReady && !reduceMotion;

  // Focus the input on open, hand focus back to the launcher on close.
  useEffect(() => {
    if (open) inputRef.current?.focus();
    else if (wasOpen.current) launcherRef.current?.focus();
    wasOpen.current = open;
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  useEffect(() => {
    logRef.current?.scrollTo({ top: logRef.current.scrollHeight, behavior: reduceMotion ? 'auto' : 'smooth' });
  }, [messages, typing, reduceMotion]);

  useEffect(() => () => window.clearTimeout(replyTimer.current), []);

  const ask = (question: string) => {
    const text = question.trim().slice(0, 300);
    if (!text || typing) return;
    setMessages((m) => [...m, { id: nextId.current++, from: 'user', text }]);
    setDraft('');
    setTyping(true);
    const answer = reply(text);
    replyTimer.current = window.setTimeout(
      () => {
        setMessages((m) => [...m, { id: nextId.current++, from: 'bot', ...answer }]);
        setTyping(false);
      },
      reduceMotion ? 0 : 450
    );
  };

  const restart = () => {
    window.clearTimeout(replyTimer.current);
    setTyping(false);
    setMessages([greetingMessage()]);
    inputRef.current?.focus();
  };

  // On small screens the panel covers the page, so close it when jumping to a section.
  const onLink = (href: string) => {
    if (href.startsWith('#') && window.matchMedia('(max-width: 639px)').matches) setOpen(false);
  };

  const last = messages[messages.length - 1];

  return (
    <>
      <AnimatePresence>
        {open && (
          <motion.div
            id={panelId}
            role="dialog"
            aria-label="Chat with Tanishq's assistant"
            initial={{ opacity: 0, y: 16, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.98 }}
            transition={{ duration: 0.2, ease: 'easeOut' }}
            className={cn(
              'fixed bottom-28 right-4 z-40 flex h-[min(34rem,calc(100svh-9rem))] w-[min(24rem,calc(100vw-2rem))] origin-bottom-right flex-col overflow-hidden sm:right-6',
              'rounded-2xl border border-zinc-200 bg-white/95 shadow-xl backdrop-blur dark:border-zinc-800 dark:bg-zinc-900/95'
            )}
          >
            <header className="flex items-center gap-3 border-b border-zinc-200 px-4 py-3 dark:border-zinc-800">
              <span className="grid h-9 w-9 place-items-center rounded-full bg-accent/10">
                <Bot className="h-5 w-5 text-accent" aria-hidden="true" />
              </span>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-zinc-900 dark:text-zinc-50">Ask about Tanishq</p>
                <p className="text-xs text-zinc-500 dark:text-zinc-400">Instant answers from this portfolio</p>
              </div>
              <button
                type="button"
                onClick={restart}
                aria-label="Restart conversation"
                className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <RotateCcw className="h-4 w-4" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setOpen(false)}
                aria-label="Close chat"
                className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </header>

            <div
              ref={logRef}
              role="log"
              aria-live="polite"
              aria-relevant="additions"
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain px-4 py-4"
            >
              {messages.map((m) => (
                <div key={m.id} className={cn('flex', m.from === 'user' ? 'justify-end' : 'justify-start')}>
                  <div
                    className={cn(
                      'max-w-[85%] whitespace-pre-line rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed',
                      m.from === 'user'
                        ? 'rounded-br-md bg-accent text-accent-fg'
                        : 'rounded-bl-md bg-zinc-100 text-zinc-800 dark:bg-zinc-800 dark:text-zinc-100'
                    )}
                  >
                    <span className="sr-only">{m.from === 'user' ? 'You: ' : 'Assistant: '}</span>
                    {m.text}
                    {m.links && m.links.length > 0 && (
                      <span className="mt-2 flex flex-wrap gap-x-3 gap-y-1">
                        {m.links.map((l) => {
                          const external = !l.href.startsWith('#') && !l.href.startsWith('/');
                          return (
                            <a
                              key={l.href}
                              href={l.href}
                              onClick={() => onLink(l.href)}
                              {...(external && { target: '_blank', rel: 'noopener noreferrer' })}
                              {...(l.href.endsWith('.pdf') && { download: true })}
                              className="font-medium text-accent underline-offset-2 hover:underline"
                            >
                              {l.label}
                              {external && <span aria-hidden="true"> ↗</span>}
                            </a>
                          );
                        })}
                      </span>
                    )}
                  </div>
                </div>
              ))}
              {typing && (
                <div className="flex justify-start" aria-label="Assistant is typing">
                  <div className="flex gap-1 rounded-2xl rounded-bl-md bg-zinc-100 px-3.5 py-3 dark:bg-zinc-800">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 motion-reduce:animate-none"
                        style={{ animationDelay: `${i * 120}ms` }}
                      />
                    ))}
                  </div>
                </div>
              )}
            </div>

            {!typing && last.from === 'bot' && last.suggestions && last.suggestions.length > 0 && (
              <div className="flex flex-wrap gap-2 px-4 pb-2">
                {last.suggestions.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => ask(s)}
                    className="rounded-full border border-zinc-200 px-3 py-1 text-xs font-medium text-zinc-700 transition hover:border-accent hover:text-accent dark:border-zinc-700 dark:text-zinc-300"
                  >
                    {s}
                  </button>
                ))}
              </div>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                ask(draft);
              }}
              className="flex items-center gap-2 border-t border-zinc-200 p-3 dark:border-zinc-800"
            >
              <label htmlFor={`${panelId}-input`} className="sr-only">
                Your question
              </label>
              <input
                id={`${panelId}-input`}
                ref={inputRef}
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                maxLength={300}
                autoComplete="off"
                placeholder="Ask about projects, skills, experience…"
                className="min-w-0 flex-1 rounded-full border border-zinc-200 bg-transparent px-4 py-2 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-accent focus:outline-none dark:border-zinc-700 dark:text-zinc-100"
              />
              <button
                type="submit"
                disabled={!draft.trim() || typing}
                aria-label="Send"
                className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-accent text-accent-fg transition disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </form>
            {AVATAR_SCENE && (
              <p className="px-4 pb-2 text-center text-[10px] text-zinc-400 dark:text-zinc-500">
                3D model:{' '}
                <a href={AVATAR_CREDIT.href} target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                  “{AVATAR_CREDIT.title}” by {AVATAR_CREDIT.author}
                </a>
                , made with Spline,{' '}
                <a href="https://creativecommons.org/licenses/by/4.0/" target="_blank" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
                  CC BY 4.0
                </a>
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      <button
        ref={launcherRef}
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        aria-label={open ? 'Close chat assistant' : 'Open chat assistant'}
        className={cn(
          'fixed bottom-4 right-4 z-40 h-20 w-20 rounded-full sm:bottom-6 sm:right-6',
          'border border-zinc-200 bg-white/80 shadow-lg backdrop-blur transition hover:-translate-y-0.5 hover:shadow-xl',
          'dark:border-zinc-800 dark:bg-zinc-900/80'
        )}
      >
        {showAvatar ? (
          <Suspense fallback={<span className="grid h-full w-full place-items-center"><LauncherIcon /></span>}>
            <SplineAvatar scene={AVATAR_SCENE} fallback={<LauncherIcon />} />
          </Suspense>
        ) : (
          <span className="grid h-full w-full place-items-center">
            <LauncherIcon />
          </span>
        )}
      </button>
    </>
  );
};

export default ChatWidget;
