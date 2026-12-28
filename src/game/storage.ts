import {PlayerProfile} from './types';

const STORAGE_KEY = 'typing-master-sword-dance:v1';

export const DEFAULT_PROFILE: PlayerProfile = {
  prefs: {
    fontSizeCm: 1,
    soundEnabled: true,
    touchKeypad: false,
    stageId: 'bamboo',
    lastMode: 'campaign',
    learnLessonId: 'home-row',
    trainSubMode: 'letters',
  },
  stats: {
    bestWpm: 0,
    bestAccuracy: 0,
    highScore: 0,
    maxCombo: 0,
    totalDefeated: 0,
    bossesDefeated: 0,
    totalCharsTyped: 0,
    totalParries: 0,
    flawlessBosses: 0,
    rareMovesUsed: 0,
    unlockedMoves: [1, 2, 3],
    unlockedAchievements: [],
    completedLessons: [],
    weakKeys: {},
  },
};

export function loadProfile(): PlayerProfile {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PROFILE;
    const parsed = JSON.parse(raw) as Partial<PlayerProfile>;
    return {
      prefs: {
        ...DEFAULT_PROFILE.prefs,
        ...(parsed.prefs ?? {}),
      },
      stats: {
        ...DEFAULT_PROFILE.stats,
        ...(parsed.stats ?? {}),
        unlockedMoves: Array.isArray(parsed.stats?.unlockedMoves)
          ? parsed.stats.unlockedMoves
          : DEFAULT_PROFILE.stats.unlockedMoves,
        unlockedAchievements: Array.isArray(parsed.stats?.unlockedAchievements)
          ? parsed.stats.unlockedAchievements
          : [],
        completedLessons: Array.isArray(parsed.stats?.completedLessons)
          ? parsed.stats.completedLessons
          : [],
        weakKeys: parsed.stats?.weakKeys ?? {},
      },
    };
  } catch {
    return DEFAULT_PROFILE;
  }
}

export function saveProfile(profile: PlayerProfile): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors cleanly.
  }
}
