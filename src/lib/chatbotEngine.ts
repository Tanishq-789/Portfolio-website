// Rule-based matcher for the portfolio assistant. No network calls, no model:
// each intent lists keywords, and the intent whose keywords best match the message wins.

export interface ChatLink {
  label: string;
  href: string;
}

export interface Intent {
  id: string;
  /** Single words or short phrases. Phrases score higher than single words. */
  keywords: string[];
  answer: string;
  links?: ChatLink[];
  /** Follow-up suggestions shown as chips under the answer. */
  suggestions?: string[];
}

export interface BotReply {
  intentId: string;
  text: string;
  links: ChatLink[];
  suggestions: string[];
}

const normalize = (s: string) =>
  s
    .toLowerCase()
    .replace(/c\+\+/g, 'cpp')
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

/** True when a and b differ by one typo: an insertion, deletion, substitution or swapped pair. */
function closeEnough(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  // Optimal string alignment distance (Levenshtein plus adjacent transpositions).
  const d: number[][] = Array.from({ length: a.length + 1 }, (_, i) =>
    Array.from({ length: b.length + 1 }, (_, j) => (i === 0 ? j : j === 0 ? i : 0))
  );
  for (let i = 1; i <= a.length; i++) {
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
        d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
      }
    }
  }
  return d[a.length][b.length] <= 1;
}

function wordMatches(word: string, keyword: string): boolean {
  if (word === keyword) return true;
  // "projects" / "project", "skills" / "skill"
  if (keyword.length >= 4 && (word === `${keyword}s` || `${word}s` === keyword)) return true;
  return keyword.length >= 5 && word.length >= 5 && closeEnough(word, keyword);
}

function score(words: string[], text: string, intent: Intent): number {
  let total = 0;
  for (const raw of intent.keywords) {
    const keyword = normalize(raw);
    if (keyword.includes(' ')) {
      if (` ${text} `.includes(` ${keyword} `)) total += 3;
    } else if (words.some((w) => wordMatches(w, keyword))) {
      total += 1;
    }
  }
  return total;
}

export function createBot(intents: Intent[], fallback: Omit<Intent, 'keywords'>) {
  const toReply = (intent: Omit<Intent, 'keywords'>): BotReply => ({
    intentId: intent.id,
    text: intent.answer,
    links: intent.links ?? [],
    suggestions: intent.suggestions ?? [],
  });

  return function reply(message: string): BotReply {
    const text = normalize(message);
    const words = text.split(' ').filter(Boolean);
    let best: Intent | null = null;
    let bestScore = 0;
    for (const intent of intents) {
      const s = score(words, text, intent);
      if (s > bestScore) {
        best = intent;
        bestScore = s;
      }
    }
    return toReply(best ?? fallback);
  };
}
