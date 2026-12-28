export type GameScreen = 'TITLE' | 'PLAYING' | 'PAUSED' | 'SUMMARY';

export type GameMode =
  | 'learn'
  | 'train'
  | 'campaign'
  | 'boss_rush'
  | 'endless'
  | 'zen';

export type TrainSubMode = 'letters' | 'bigrams' | 'words' | 'weak_keys';

export type StageId = 'bamboo' | 'citadel' | 'storm' | 'sakura';

export type MoveStyle =
  | 'Wind Blade'
  | 'Thrust & Flurry'
  | 'Earth & Iron'
  | 'Shadow & Dance'
  | 'Elemental Arts'
  | 'Sovereign Finishers';

export type MovePattern =
  | 'slash_arc'
  | 'double_cross'
  | 'triple_flurry'
  | 'rising_upper'
  | 'overhead_cleave'
  | 'spinning_vortex'
  | 'blink_thrust'
  | 'wave_projectile'
  | 'lightning_strike'
  | 'meteor_drop'
  | 'petal_storm'
  | 'dragon_sweep'
  | 'ground_shatter'
  | 'crescent_moon'
  | 'mirror_clone'
  | 'spiral_lance'
  | 'ink_ring'
  | 'eclipse_nova'
  | 'dimension_cut'
  | 'twin_dragon'
  | 'chain_lightning'
  | 'blade_rain';

export type MoveMotion =
  | 'dash'
  | 'leap'
  | 'spin'
  | 'blink'
  | 'backflip'
  | 'glide'
  | 'stance'
  | 'vault';

export interface SwordMove {
  id: number;
  name: string;
  style: MoveStyle;
  tier: 1 | 2 | 3 | 4 | 5;
  damage: number;
  pattern: MovePattern;
  motion: MoveMotion;
  color: string;
  secondaryColor: string;
  minCombo: number;
  duration: number;
  hitstop: number;
  shake: number;
  sfx: 'swift' | 'pierce' | 'heavy' | 'element' | 'arcane' | 'ultimate';
  rare?: boolean;
}

export type EnemyKind = 'soldier' | 'boss';

export type EnemyArchetypeId =
  | 'footman'
  | 'shield_bearer'
  | 'spearman'
  | 'archer'
  | 'assassin'
  | 'iron_knight'
  | 'oni_warlord'
  | 'shadow_wyrm'
  | 'iron_colossus'
  | 'crimson_kitsune'
  | 'obsidian_shogun'
  | 'storm_leviathan';

export interface EnemyArchetype {
  id: EnemyArchetypeId;
  name: string;
  kind: EnemyKind;
  maxHp: number;
  attackDamage: number;
  attackInterval: number;
  scale: number;
  primaryColor: string;
  accentColor: string;
  weapon: 'katana' | 'shield' | 'spear' | 'bow' | 'daggers' | 'greatsword' | 'kanabo' | 'claws' | 'hammer' | 'fan' | 'odachi' | 'trident';
  stageId: StageId;
  subtitle: string;
}

export interface StageConfig {
  id: StageId;
  name: string;
  imageUrl: string;
  fallbackGradient: string;
  groundTint: string;
  weather: 'mist' | 'embers' | 'rain' | 'petals';
  accentColor: string;
}

export interface LearnLesson {
  id: string;
  title: string;
  keys: string;
  description: string;
  drills: string[];
}

export interface PlayerPrefs {
  fontSizeCm: number;
  soundEnabled: boolean;
  touchKeypad: boolean;
  stageId: StageId;
  lastMode: GameMode;
  learnLessonId: string;
  trainSubMode: TrainSubMode;
}

export interface PlayerStats {
  bestWpm: number;
  bestAccuracy: number;
  highScore: number;
  maxCombo: number;
  totalDefeated: number;
  bossesDefeated: number;
  totalCharsTyped: number;
  totalParries: number;
  flawlessBosses: number;
  rareMovesUsed: number;
  unlockedMoves: number[];
  unlockedAchievements: string[];
  completedLessons: string[];
  weakKeys: Record<string, number>;
}

export interface PlayerProfile {
  prefs: PlayerPrefs;
  stats: PlayerStats;
}

export interface SessionSummary {
  victory: boolean;
  mode: GameMode;
  score: number;
  wpm: number;
  accuracy: number;
  maxCombo: number;
  enemiesDefeated: number;
  damageDealt: number;
  movesUsed: number;
  newMovesUnlocked: number;
  durationSec: number;
  waveReached: number;
  damageTaken: number;
  parries: number;
  flawlessWords: number;
}

export interface ActiveEnemy {
  uid: number;
  archetype: EnemyArchetype;
  hp: number;
  maxHp: number;
  x: number;
  targetX: number;
  yOffset: number;
  vy: number;
  knockbackX: number;
  state: 'idle' | 'approach' | 'telegraph' | 'attack' | 'recover' | 'hurt' | 'dead';
  stateTimer: number;
  attackTimer: number;
  attackStyle: 'lunge' | 'leap_slam' | 'spin_slash' | 'wave';
  hurtFlash: number;
  shieldCharges: number;
  hasHitDuringAttack: boolean;
}

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  alpha: number;
  life: number;
  maxLife: number;
  gravity: number;
  shape: 'spark' | 'petal' | 'ring' | 'ink' | 'shard' | 'ember' | 'dust';
  rotation: number;
  vRot: number;
}

export interface FloatingText {
  x: number;
  y: number;
  vy: number;
  text: string;
  color: string;
  life: number;
  maxLife: number;
  scale: number;
}

export interface ActiveVfx {
  id: number;
  move: SwordMove;
  x: number;
  y: number;
  targetX: number;
  targetY: number;
  elapsed: number;
  duration: number;
  facing: number;
  seed: number;
}

export interface EnemyAttackVfx {
  x: number;
  y: number;
  color: string;
  accent: string;
  angle: number;
  elapsed: number;
  duration: number;
  style: ActiveEnemy['attackStyle'];
}

export interface Afterimage {
  x: number;
  y: number;
  pose: string;
  alpha: number;
  color: string;
  lean: number;
}

export interface ArenaAmbient {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  phase: number;
}
