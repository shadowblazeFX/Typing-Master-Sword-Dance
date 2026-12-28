import {REAL_WORDS, WORD_COUNT} from './wordBank';

export type SentenceSource = 'live' | 'local';

interface QueueItem {
  text: string;
  source: SentenceSource;
}

const liveQueue: QueueItem[] = [];
const seenRecent = new Set<string>();
let fetching = false;
let lastSource: SentenceSource = 'local';
let onQueueUpdated: ((source: SentenceSource, queued: number) => void) | null = null;

function sanitizeSentence(raw: string): string {
  const cleaned = raw
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[\u2013\u2014]/g, ' ')
    .replace(/[^a-zA-Z0-9.,'?!\s-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  // Keep clean lowercase Monkeytype flow without awkward trailing symbols or numbers
  return cleaned
    .toLowerCase()
    .replace(/[^a-z.,' ]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function remember(text: string): boolean {
  const key = text.slice(0, 48);
  if (seenRecent.has(key)) return false;
  seenRecent.add(key);
  if (seenRecent.size > 120) {
    const first = seenRecent.values().next().value;
    if (first) seenRecent.delete(first);
  }
  return true;
}

async function fetchOneFromDummyJson(): Promise<string | null> {
  const res = await fetch('https://dummyjson.com/quotes/random', {
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {quote?: string};
  if (!data?.quote) return null;
  const clean = sanitizeSentence(data.quote);
  if (clean.length < 36 || clean.length > 220) return null;
  return clean;
}

async function fetchOneFromWikipedia(): Promise<string | null> {
  const res = await fetch('https://en.wikipedia.org/api/rest_v1/page/random/summary', {
    cache: 'no-store',
  });
  if (!res.ok) return null;
  const data = (await res.json()) as {extract?: string};
  if (!data?.extract) return null;
  const sentences = data.extract.split(/(?<=[.!?])\s+/);
  for (const s of sentences) {
    const clean = sanitizeSentence(s);
    if (clean.length >= 42 && clean.length <= 180) {
      return clean;
    }
  }
  return null;
}

export function subscribeSentenceStatus(
  cb: (source: SentenceSource, queued: number) => void
): () => void {
  onQueueUpdated = cb;
  cb(lastSource, liveQueue.length);
  return () => {
    if (onQueueUpdated === cb) onQueueUpdated = null;
  };
}

export async function prefetchLiveSentences(targetCount = 6): Promise<void> {
  if (fetching || liveQueue.length >= targetCount) return;
  if (typeof navigator !== 'undefined' && navigator.onLine === false) return;

  fetching = true;
  try {
    let attempts = 0;
    while (liveQueue.length < targetCount && attempts < 8) {
      attempts++;
      const useWiki = attempts % 3 === 0;
      try {
        const text = useWiki ? await fetchOneFromWikipedia() : await fetchOneFromDummyJson();
        if (text && remember(text)) {
          liveQueue.push({text, source: 'live'});
          lastSource = 'live';
          onQueueUpdated?.(lastSource, liveQueue.length);
        }
      } catch {
        // Silently fall back to next provider or local 3,400-word bank.
      }
    }
  } finally {
    fetching = false;
  }
}

function pickWord(minLen = 2, maxLen = 11): string {
  for (let i = 0; i < 12; i++) {
    const w = REAL_WORDS[Math.floor(Math.random() * WORD_COUNT)];
    if (w.length >= minLen && w.length <= maxLen) return w;
  }
  return REAL_WORDS[Math.floor(Math.random() * WORD_COUNT)];
}

/**
 * Generates varied real-word multi-word streams from the 3,400+ English word bank
 * when offline or while waiting for the next internet quote/sentence.
 */
export function generateWordBankLine(wordCount = 24): string {
  const words: string[] = [];
  let last = '';
  for (let i = 0; i < wordCount; i++) {
    let w = pickWord(2, 10);
    if (w === last) w = pickWord(3, 9);
    words.push(w);
    last = w;
  }
  return words.join(' ');
}

export function getNextSentenceChunk(): QueueItem {
  // Top up background internet sentence queue continuously.
  if (liveQueue.length < 4) {
    void prefetchLiveSentences(6);
  }
  const live = liveQueue.shift();
  if (live) {
    lastSource = 'live';
    onQueueUpdated?.(lastSource, liveQueue.length);
    return live;
  }
  lastSource = 'local';
  onQueueUpdated?.(lastSource, 0);
  return {
    text: generateWordBankLine(22),
    source: 'local',
  };
}

export function getSentenceBankInfo(): {wordCount: number; liveQueued: number; source: SentenceSource} {
  return {
    wordCount: WORD_COUNT,
    liveQueued: liveQueue.length,
    source: lastSource,
  };
}
