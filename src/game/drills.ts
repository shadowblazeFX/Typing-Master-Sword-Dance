import {GameMode, LearnLesson, TrainSubMode} from './types';
import {getNextSentenceChunk} from './sentenceEngine';
import {REAL_WORDS, WORD_COUNT} from './wordBank';

export const LEARN_LESSONS: LearnLesson[] = [
  {
    id: 'home-row',
    title: 'Home Row',
    keys: 'ASDF JKL',
    description: 'Anchor your fingers and strike cleanly from the center row.',
    drills: [
      'asdf jkl dash fall glad flask half ask all sad flag lad hall jazz',
      'ask a glad lad half a flask dash fall shall salad flag glass',
    ],
  },
  {
    id: 'top-row',
    title: 'Top Row',
    keys: 'QWERTY UIOP',
    description: 'Reach upward smoothly without lifting your palms.',
    drills: [
      'qwer uiop port tire quip wire type pure true quit ripe tour pier poet',
      'your quiet poet wrote pure poetry out prior to your trip up top',
    ],
  },
  {
    id: 'bottom-row',
    title: 'Bottom Row',
    keys: 'ZXCV BNM',
    description: 'Build curling reach for crisp lower-row slashes.',
    drills: [
      'zxcv bnm calm cave man van ban zinc zen name move comb nova beam vibe',
      'brave men move back in calm noon venom zone vanish mix cabin',
    ],
  },
  {
    id: 'alphabet-flow',
    title: 'Full Alphabet',
    keys: 'A – Z',
    description: 'Cycle cleanly across every single letter of the alphabet.',
    drills: [
      'the quick brown fox jumps over the lazy dog while sharp blades gleam',
      'pack my box with five dozen liquor jugs as quiet winds cross the valley',
    ],
  },
  {
    id: 'rhythm-flow',
    title: 'Blade Rhythm',
    keys: 'Real Sentences',
    description: 'Build natural Monkeytype flow across full English lines.',
    drills: [
      'calm focus turns every quiet breath into a swift and steady strike',
      'true mastery arrives when your hands move with effortless clarity',
    ],
  },
];

const BIGRAMS = [
  'th', 'he', 'in', 'er', 'an', 're', 'on', 'at', 'en', 'nd', 'ti', 'es', 'or',
  'te', 'of', 'st', 'ar', 'al', 'le', 'is', 'it', 'ch', 'sh', 'qu', 'wh', 'pl',
];

const ALPHABET = 'abcdefghijklmnopqrstuvwxyz';

export const FINGER_MAP: Record<string, string> = {
  q: 'Left Pinky',
  a: 'Left Pinky',
  z: 'Left Pinky',
  w: 'Left Ring',
  s: 'Left Ring',
  x: 'Left Ring',
  e: 'Left Middle',
  d: 'Left Middle',
  c: 'Left Middle',
  r: 'Left Index',
  f: 'Left Index',
  v: 'Left Index',
  t: 'Left Index',
  g: 'Left Index',
  b: 'Left Index',
  y: 'Right Index',
  h: 'Right Index',
  n: 'Right Index',
  u: 'Right Index',
  j: 'Right Index',
  m: 'Right Index',
  i: 'Right Middle',
  k: 'Right Middle',
  o: 'Right Ring',
  l: 'Right Ring',
  p: 'Right Pinky',
  ';': 'Right Pinky',
  ' ': 'Thumb',
};

export const MODE_INFO: {id: GameMode; label: string; tagline: string}[] = [
  {id: 'campaign', label: 'Campaign', tagline: 'Battle squads & Boss Monsters'},
  {id: 'learn', label: 'Learn', tagline: 'Guided alphabet & finger lines'},
  {id: 'train', label: 'Train', tagline: '3,400+ real words & weak keys'},
  {id: 'boss_rush', label: 'Boss Rush', tagline: 'Six bosses back-to-back'},
  {id: 'endless', label: 'Endless', tagline: 'Survive escalating waves'},
  {id: 'zen', label: 'Zen Dance', tagline: 'Calm flow through 108 moves'},
];

export const TRAIN_MODES: {id: TrainSubMode; label: string}[] = [
  {id: 'words', label: 'Sentences'},
  {id: 'weak_keys', label: 'Weak Keys'},
  {id: 'bigrams', label: 'Bigrams'},
  {id: 'letters', label: 'Letters'},
];

function buildWeakKeyLine(weakKeys: Record<string, number>): string {
  const sorted = Object.entries(weakKeys)
    .filter(([k]) => /^[a-z]$/.test(k))
    .sort((a, b) => b[1] - a[1])
    .slice(0, 6)
    .map(([k]) => k);

  if (sorted.length === 0) {
    return getNextSentenceChunk().text;
  }

  // Pull REAL English words from the 3,400+ word bank that contain the user's weak keys!
  const matched = REAL_WORDS.filter((w) => sorted.some((k) => w.includes(k)));
  const pool = matched.length >= 16 ? matched : REAL_WORDS;
  const words: string[] = [];
  for (let i = 0; i < 18; i++) {
    words.push(pool[Math.floor(Math.random() * pool.length)]);
  }
  return words.join(' ');
}

export function generateStreamChunk(
  mode: GameMode,
  opts: {
    step: number;
    lessonId: string;
    trainSubMode: TrainSubMode;
    weakKeys: Record<string, number>;
  }
): string {
  const {step, lessonId, trainSubMode, weakKeys} = opts;

  if (mode === 'learn') {
    const lesson = LEARN_LESSONS.find((l) => l.id === lessonId) ?? LEARN_LESSONS[0];
    return lesson.drills[step % lesson.drills.length];
  }

  if (mode === 'train') {
    if (trainSubMode === 'letters') {
      const letters: string[] = [];
      for (let i = 0; i < 20; i++) {
        letters.push(ALPHABET[Math.floor(Math.random() * ALPHABET.length)]);
      }
      return letters.join(' ');
    }
    if (trainSubMode === 'bigrams') {
      const pairs: string[] = [];
      for (let i = 0; i < 16; i++) {
        pairs.push(BIGRAMS[Math.floor(Math.random() * BIGRAMS.length)]);
      }
      return pairs.join(' ');
    }
    if (trainSubMode === 'weak_keys') {
      return buildWeakKeyLine(weakKeys);
    }
  }

  // Campaign / Boss Rush / Endless / Zen / Train Sentences:
  // Fresh live internet quotes & Wikipedia sentences backed by 3,400+ real English words!
  return getNextSentenceChunk().text;
}

export const TOTAL_DICTIONARY_WORDS = WORD_COUNT;
