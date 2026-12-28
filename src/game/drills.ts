import {GameMode, LearnLesson, TrainSubMode} from './types';

export const LEARN_LESSONS: LearnLesson[] = [
  {
    id: 'home-row',
    title: 'Home Row',
    keys: 'ASDF JKL',
    description: 'Anchor your fingers and strike cleanly from the center row.',
    drills: [
      'asdf',
      'jkl;',
      'fjdk',
      'slag',
      'dash',
      'fall',
      'glad',
      'flask',
      'half',
      'dask',
      'kale',
      'lad',
      'ask',
      'all',
      'sad',
    ],
  },
  {
    id: 'top-row',
    title: 'Top Row',
    keys: 'QWERTY UIOP',
    description: 'Reach upward smoothly without lifting your palms.',
    drills: [
      'qwer',
      'uiop',
      'port',
      'tire',
      'quip',
      'yore',
      'wire',
      'type',
      'pure',
      'true',
      'quit',
      'ripe',
      'tour',
      'pier',
      'poet',
    ],
  },
  {
    id: 'bottom-row',
    title: 'Bottom Row',
    keys: 'ZXCV BNM',
    description: 'Build curling reach for crisp lower-row slashes.',
    drills: [
      'zxcv',
      'bnm',
      'calm',
      'cave',
      'man',
      'van',
      'ban',
      'zinc',
      'zen',
      'name',
      'move',
      'comb',
      'nova',
      'beam',
      'vibe',
    ],
  },
  {
    id: 'alphabet-flow',
    title: 'Full Alphabet',
    keys: 'A – Z',
    description: 'Cycle cleanly across every single letter of the alphabet.',
    drills: [
      'abcd',
      'efgh',
      'ijkl',
      'mnop',
      'qrst',
      'uvwx',
      'yzab',
      'azby',
      'cxdw',
      'evfu',
      'gths',
      'irjq',
      'kplo',
      'mn',
    ],
  },
  {
    id: 'rhythm-flow',
    title: 'Blade Rhythm',
    keys: 'Fluid Combos',
    description: 'Link balanced words into effortless combat cadences.',
    drills: [
      'wind',
      'steel',
      'blade',
      'slash',
      'focus',
      'swift',
      'grace',
      'strike',
      'parry',
      'dance',
      'honor',
      'crest',
      'tempo',
      'still',
    ],
  },
];

export const COMBAT_WORDS_EASY = [
  'cut',
  'arc',
  'run',
  'zen',
  'ash',
  'sky',
  'fog',
  'oak',
  'bow',
  'ice',
  'rim',
  'jaw',
  'vex',
  'zip',
  'kit',
  'axe',
  'bay',
  'dew',
  'elf',
  'fin',
  'gem',
  'hex',
  'ink',
  'joy',
];

export const COMBAT_WORDS_MEDIUM = [
  'blade',
  'slash',
  'steel',
  'swift',
  'frost',
  'ember',
  'storm',
  'guard',
  'parry',
  'lance',
  'crest',
  'lotus',
  'drake',
  'ghost',
  'flash',
  'pivot',
  'sweep',
  'flame',
  'ridge',
  'night',
  'lunar',
  'forge',
  'valor',
  'glide',
  'drift',
  'thorn',
  'spark',
  'shade',
];

export const COMBAT_WORDS_HARD = [
  'horizon',
  'eclipse',
  'crescent',
  'phantom',
  'tempest',
  'bastion',
  'crimson',
  'shatter',
  'sovereign',
  'thunder',
  'whirlwind',
  'glacier',
  'lantern',
  'obsidian',
  'sanctuary',
  'requiem',
  'cyclone',
  'avalanche',
  'monsoon',
  'vanguard',
  'discipline',
  'silhouettes',
  'cataclysm',
];

const BIGRAMS = [
  'th',
  'he',
  'in',
  'er',
  'an',
  're',
  'on',
  'at',
  'en',
  'nd',
  'ti',
  'es',
  'or',
  'te',
  'of',
  'st',
  'ar',
  'al',
  'le',
  'is',
  'it',
  'ch',
  'sh',
  'qu',
  'zx',
  'pl',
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
};

export const MODE_INFO: {id: GameMode; label: string; tagline: string}[] = [
  {id: 'campaign', label: 'Campaign', tagline: 'Battle squads & Boss Monsters'},
  {id: 'learn', label: 'Learn', tagline: 'Guided alphabet & finger drills'},
  {id: 'train', label: 'Train', tagline: 'Speed, bigrams & weak-key focus'},
  {id: 'boss_rush', label: 'Boss Rush', tagline: 'Six bosses back-to-back'},
  {id: 'endless', label: 'Endless', tagline: 'Survive escalating waves'},
  {id: 'zen', label: 'Zen Dance', tagline: 'Calm flow through all 108 moves'},
];

export const TRAIN_MODES: {id: TrainSubMode; label: string}[] = [
  {id: 'letters', label: 'Letters'},
  {id: 'bigrams', label: 'Bigrams'},
  {id: 'words', label: 'Words'},
  {id: 'weak_keys', label: 'Weak Keys'},
];

export function generateNextTarget(
  mode: GameMode,
  opts: {
    wave: number;
    step: number;
    lessonId: string;
    trainSubMode: TrainSubMode;
    weakKeys: Record<string, number>;
    previous?: string;
  }
): string {
  const {wave, step, lessonId, trainSubMode, weakKeys, previous} = opts;

  if (mode === 'learn') {
    const lesson = LEARN_LESSONS.find((l) => l.id === lessonId) ?? LEARN_LESSONS[0];
    return lesson.drills[step % lesson.drills.length];
  }

  if (mode === 'train') {
    if (trainSubMode === 'letters') {
      // Single bold 1cm letter or clean 4-letter block so players keep rapid strike rhythm.
      const idx = (step * 5 + Math.floor(Math.random() * 26)) % ALPHABET.length;
      const ch = ALPHABET[idx];
      return ch === previous ? ALPHABET[(idx + 1) % 26] : ch;
    }
    if (trainSubMode === 'bigrams') {
      return BIGRAMS[(step * 3 + Math.floor(Math.random() * BIGRAMS.length)) % BIGRAMS.length];
    }
    if (trainSubMode === 'weak_keys') {
      const sorted = Object.entries(weakKeys)
        .filter(([k]) => /^[a-z]$/.test(k))
        .sort((a, b) => b[1] - a[1])
        .slice(0, 6)
        .map(([k]) => k);
      if (sorted.length > 0) {
        let out = '';
        for (let i = 0; i < 4; i++) {
          out += sorted[Math.floor(Math.random() * sorted.length)];
        }
        return out;
      }
      return ALPHABET[step % ALPHABET.length];
    }
  }

  if (mode === 'zen') {
    const pool = [...COMBAT_WORDS_EASY, ...COMBAT_WORDS_MEDIUM];
    return pool[(step * 3 + Math.floor(Math.random() * pool.length)) % pool.length];
  }

  // Campaign / Boss Rush / Endless / Train Words
  if (mode === 'boss_rush' || wave >= 6) {
    const pool = wave >= 9 ? COMBAT_WORDS_HARD : [...COMBAT_WORDS_MEDIUM, ...COMBAT_WORDS_HARD];
    const pick = pool[Math.floor(Math.random() * pool.length)];
    return pick === previous ? pool[(pool.indexOf(pick) + 1) % pool.length] : pick;
  }

  const pool =
    wave <= 2
      ? COMBAT_WORDS_EASY
      : wave <= 5
        ? [...COMBAT_WORDS_EASY, ...COMBAT_WORDS_MEDIUM]
        : COMBAT_WORDS_MEDIUM;
  const pick = pool[Math.floor(Math.random() * pool.length)];
  return pick === previous ? pool[(pool.indexOf(pick) + 1) % pool.length] : pick;
}
