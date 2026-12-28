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

// 6 disciplines × 18 handcrafted techniques = 108 distinct sword moves & attacks.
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
      'double_cross',
      'slash_arc',
      'mirror_clone',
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
      'slash_arc',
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
      'blink_thrust',
      'crescent_moon',
      'petal_storm',
      'spinning_vortex',
      'double_cross',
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
    ],
  },
  {
    style: 'Elemental Arts',
    color: '#fb7185',
    secondary: '#38bdf8',
    sfx: 'element',
    baseDamage: 32,
    patterns: [
      'lightning_strike',
      'dragon_sweep',
      'wave_projectile',
      'petal_storm',
      'spiral_lance',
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
    ],
  },
  {
    style: 'Sovereign Finishers',
    color: '#f59e0b',
    secondary: '#ef4444',
    sfx: 'ultimate',
    baseDamage: 46,
    patterns: [
      'eclipse_nova',
      'dragon_sweep',
      'meteor_drop',
      'lightning_strike',
      'ink_ring',
      'petal_storm',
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
    ],
  },
];

export const SWORD_MOVES: SwordMove[] = STYLE_SPECS.flatMap((spec, styleIdx) =>
  spec.names.map((name, idx) => {
    const id = styleIdx * 18 + idx + 1;
    const tier = Math.min(5, Math.floor(idx / 4) + 1 + (styleIdx === 5 ? 1 : 0)) as
      | 1
      | 2
      | 3
      | 4
      | 5;
    const pattern = spec.patterns[(idx + styleIdx) % spec.patterns.length];
    const motion = spec.motions[(idx + styleIdx * 2) % spec.motions.length];
    const minCombo = styleIdx === 5 ? 8 + idx * 2 : Math.max(0, Math.floor(idx / 2) * 2);
    const damage = Math.round(spec.baseDamage + idx * 2.2 + tier * 5);
    const isElementalFire =
      spec.style === 'Elemental Arts' && /Ember|Flame|Solar|Inferno|Magma|Ash/.test(name);
    const isElementalIce =
      spec.style === 'Elemental Arts' && /Frost|Glacier|Rime|Azure|Hail|Blizzard/.test(name);
    const isElementalVolt =
      spec.style === 'Elemental Arts' && /Thunder|Volt|Storm|Spark|Tempest|Plasma/.test(name);

    const color = isElementalFire
      ? '#fb923c'
      : isElementalIce
        ? '#7dd3fc'
        : isElementalVolt
          ? '#fde047'
          : spec.color;
    const secondaryColor = isElementalFire
      ? '#dc2626'
      : isElementalIce
        ? '#0284c7'
        : isElementalVolt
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
      duration: spec.style === 'Sovereign Finishers' ? 0.78 : tier >= 4 ? 0.62 : 0.46,
      hitstop: spec.style === 'Sovereign Finishers' ? 0.09 : tier >= 3 ? 0.055 : 0.032,
      shake: spec.style === 'Sovereign Finishers' ? 14 : tier >= 3 ? 8 : 4.5,
      sfx: spec.sfx,
    };
  })
);

export const MOVE_STYLES: MoveStyle[] = STYLE_SPECS.map((s) => s.style);

// Selects a varied move so players naturally witness all 108 moves across a run.
export function pickMoveForCombo(
  combo: number,
  stepIndex: number,
  isFinisher: boolean
): SwordMove {
  if (isFinisher && combo >= 6) {
    const finishers = SWORD_MOVES.filter((m) => m.style === 'Sovereign Finishers');
    return finishers[(stepIndex + combo) % finishers.length];
  }
  const eligible = SWORD_MOVES.filter(
    (m) => m.minCombo <= combo + 4 && m.style !== 'Sovereign Finishers'
  );
  const pool = eligible.length > 0 ? eligible : SWORD_MOVES.slice(0, 18);
  return pool[(stepIndex * 7 + combo * 3) % pool.length];
}
