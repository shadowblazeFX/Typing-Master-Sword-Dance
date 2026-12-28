import {MoveMotion, MovePattern, MoveStyle, SwordMove} from './types';

interface StyleSpec {
  style: MoveStyle;
  color: string;
  secondary: string;
  sfx: SwordMove['sfx'];
  names: string[];
  patterns: MovePattern[];
  motions: MoveMotion[];
  baseDamage: number;
}

// 6 disciplines × 20 handcrafted techniques = 120 distinct sword moves & attacks.
const STYLE_SPECS: StyleSpec[] = [
  {
    style: 'Wind Blade',
    color: '#bae6fd',
    secondary: '#38bdf8',
    sfx: 'swift',
    baseDamage: 18,
    patterns: [
      'slash_arc',
      'crescent_moon',
      'double_cross',
      'wave_projectile',
      'rising_upper',
      'spinning_vortex',
      'dimension_cut',
    ],
    motions: ['dash', 'glide', 'backflip', 'vault'],
    names: [
      'Zephyr Cut',
      'Gale Flash',
      'Breeze Draw',
      'Bamboo Whisper',
      'Tailwind Arc',
      'Swallow Turn',
      'Cyclone Step',
      'Draft Sever',
      'Tempest Shear',
      'Slipstream Cross',
      'Sighing Crescent',
      'Autumn Gust',
      'Reed Split',
      'Whirlwind Sweep',
      'Skyward Current',
      'Vortex Wake',
      'Monsoon Edge',
      'Horizon Gale',
      'Mist Severance',
      'Zephyr Cascade',
    ],
  },
  {
    style: 'Thrust & Flurry',
    color: '#fef08a',
    secondary: '#f59e0b',
    sfx: 'pierce',
    baseDamage: 22,
    patterns: [
      'blink_thrust',
      'triple_flurry',
      'spiral_lance',
      'blade_rain',
      'double_cross',
      'mirror_clone',
      'dimension_cut',
    ],
    motions: ['dash', 'blink', 'glide', 'stance'],
    names: [
      'Needle Point',
      'Hornet Volley',
      'Starlight Pierce',
      'Twin Fang',
      'Silver Lunge',
      'Triple Needle',
      'Viper Strike',
      'Flash Thrust',
      'Spindle Flurry',
      'Comet Needle',
      'Seven Stars',
      'Swift Rapier',
      'Lancer Waltz',
      'Iron Thread',
      'Sunbeam Skewer',
      'Echo Thrust',
      'Piercing Rain',
      'Zero Point',
      'Golden Barrage',
      'Hundred Needles',
    ],
  },
  {
    style: 'Earth & Iron',
    color: '#fdba74',
    secondary: '#ea580c',
    sfx: 'heavy',
    baseDamage: 28,
    patterns: [
      'overhead_cleave',
      'ground_shatter',
      'rising_upper',
      'meteor_drop',
      'ink_ring',
      'twin_dragon',
    ],
    motions: ['leap', 'stance', 'vault', 'dash'],
    names: [
      'Mountain Split',
      'Anvil Drop',
      'Tectonic Break',
      'Stone Breaker',
      'Iron Hew',
      'Boulder Cleave',
      'Hammer Arc',
      'Ridge Rend',
      'Quake Slash',
      'Granite Guard',
      'Titan Fall',
      'Basalt Crush',
      'Canyon Carver',
      'Pillar Snap',
      'Core Rupture',
      'Iron Curtain',
      'Earthshaker',
      'Obsidian Drop',
      'Volcanic Fault',
      'Forge Sovereign',
    ],
  },
  {
    style: 'Shadow & Dance',
    color: '#e2e8f0',
    secondary: '#a855f7',
    sfx: 'arcane',
    baseDamage: 25,
    patterns: [
      'mirror_clone',
      'dimension_cut',
      'crescent_moon',
      'petal_storm',
      'spinning_vortex',
      'blink_thrust',
      'blade_rain',
    ],
    motions: ['blink', 'backflip', 'spin', 'glide'],
    names: [
      'Crescent Waltz',
      'Blink Step',
      'Phantom Cross',
      'Night Veil',
      'Mirror Slash',
      'Dusk Ribbon',
      'Silent Pirouette',
      'Ghost Petal',
      'Moonlit Twist',
      'Shade Reversal',
      'Velvet Arc',
      'Lantern Drift',
      'Double Mirage',
      'Flicker Dance',
      'Obsidian Waltz',
      'Midnight Turn',
      'Spectral Fan',
      'Shadow Cascade',
      'Void Etude',
      'Nightfall Cut',
    ],
  },
  {
    style: 'Elemental Arts',
    color: '#fb7185',
    secondary: '#38bdf8',
    sfx: 'element',
    baseDamage: 32,
    patterns: [
      'chain_lightning',
      'twin_dragon',
      'lightning_strike',
      'dragon_sweep',
      'wave_projectile',
      'petal_storm',
      'blade_rain',
      'ground_shatter',
    ],
    motions: ['leap', 'spin', 'dash', 'blink'],
    names: [
      'Ember Arc',
      'Frost Lotus',
      'Thunder Fang',
      'Crimson Flame',
      'Glacier Bite',
      'Volt Cascade',
      'Ash Blossom',
      'Rime Wave',
      'Storm Serpent',
      'Solar Brand',
      'Hail Barrage',
      'Spark Crescent',
      'Inferno Thread',
      'Azure Tide',
      'Tempest Bolt',
      'Magma Sweep',
      'Blizzard Dance',
      'Plasma Rend',
      'Twin Storm',
      'Skyfire Verdict',
    ],
  },
  {
    style: 'Sovereign Finishers',
    color: '#f59e0b',
    secondary: '#ef4444',
    sfx: 'ultimate',
    baseDamage: 48,
    patterns: [
      'eclipse_nova',
      'dimension_cut',
      'twin_dragon',
      'blade_rain',
      'chain_lightning',
      'meteor_drop',
      'dragon_sweep',
      'ink_ring',
    ],
    motions: ['leap', 'blink', 'spin', 'vault'],
    names: [
      'Eclipse Sovereign',
      'Thousand Petals',
      'Heaven Rend',
      'Crimson Zenith',
      'Astral Judgment',
      'Emperor Draw',
      'Sovereign Lotus',
      'Dragon Ascension',
      'Immortal Arc',
      'World Splitter',
      'Dawnbringer',
      'Vermilion Nova',
      'Celestial Fall',
      'Shogun Requiem',
      'Infinite Cross',
      'Godslayer Sweep',
      'Eternal Dance',
      'Final Horizon',
      'Judgment Zero',
      'Blade of Heaven',
    ],
  },
];

export const SWORD_MOVES: SwordMove[] = STYLE_SPECS.flatMap((spec, styleIdx) =>
  spec.names.map((name, idx) => {
    const id = styleIdx * 20 + idx + 1;
    const tier = Math.min(5, Math.floor(idx / 4) + 1 + (styleIdx === 5 ? 1 : 0)) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    const pattern = spec.patterns[(idx + styleIdx) % spec.patterns.length];
    const motion = spec.motions[(idx + styleIdx * 2) % spec.motions.length];
    const minCombo = styleIdx === 5 ? 4 + idx * 2 : 0;
    const damage = Math.round(spec.baseDamage + idx * 2.1 + tier * 5);

    const isFire =
      spec.style === 'Elemental Arts' && /Ember|Flame|Solar|Inferno|Magma|Ash|Skyfire/.test(name);
    const isIce =
      spec.style === 'Elemental Arts' && /Frost|Glacier|Rime|Azure|Hail|Blizzard/.test(name);
    const isVolt =
      spec.style === 'Elemental Arts' && /Thunder|Volt|Storm|Spark|Tempest|Plasma/.test(name);

    const color = isFire
      ? '#fb923c'
      : isIce
        ? '#7dd3fc'
        : isVolt
          ? '#fde047'
          : spec.color;
    const secondaryColor = isFire
      ? '#dc2626'
      : isIce
        ? '#0284c7'
        : isVolt
          ? '#a855f7'
          : spec.secondary;

    return {
      id,
      name,
      style: spec.style,
      tier,
      damage,
      pattern,
      motion,
      color,
      secondaryColor,
      minCombo,
      duration: spec.style === 'Sovereign Finishers' ? 0.85 : tier >= 4 ? 0.65 : 0.5,
      hitstop: spec.style === 'Sovereign Finishers' ? 0.095 : tier >= 3 ? 0.058 : 0.036,
      shake: spec.style === 'Sovereign Finishers' ? 16 : tier >= 3 ? 9.5 : 5,
      sfx: spec.sfx,
    };
  })
);

export const MOVE_STYLES: MoveStyle[] = STYLE_SPECS.map((s) => s.style);

// Non-repeating shuffled deck across all 100 standard moves & 20 Sovereign Finishers
// so every word feels fresh, varied, and cinematic from the very first strike.
let standardDeck: number[] = [];
let finisherDeck: number[] = [];

function shuffle(arr: number[]): number[] {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function pickMoveForCombo(
  combo: number,
  _stepIndex: number,
  isFinisher: boolean
): SwordMove {
  if (isFinisher) {
    if (finisherDeck.length === 0) {
      finisherDeck = shuffle(
        SWORD_MOVES.filter((m) => m.style === 'Sovereign Finishers').map((m) => m.id)
      );
    }
    const id = finisherDeck.pop()!;
    return SWORD_MOVES.find((m) => m.id === id) ?? SWORD_MOVES[SWORD_MOVES.length - 1];
  }

  if (standardDeck.length === 0) {
    // Mix all 100 core combat styles fairly so players see diverse choreography immediately
    standardDeck = shuffle(
      SWORD_MOVES.filter((m) => m.style !== 'Sovereign Finishers').map((m) => m.id)
    );
  }
  const id = standardDeck.pop()!;
  const base = SWORD_MOVES.find((m) => m.id === id) ?? SWORD_MOVES[0];
  // Scale high combo strikes dynamically for rewarding combat flow
  if (combo >= 25 && base.tier < 5) {
    return {...base, shake: base.shake + 2};
  }
  return base;
}
