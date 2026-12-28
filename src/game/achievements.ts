export interface AchievementDef {
  id: string;
  title: string;
  description: string;
}

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'untouchable_wave',
    title: 'Untouchable',
    description: 'Defeat an enemy wave without taking damage.',
  },
  {
    id: 'boss_flawless',
    title: 'Flawless Slayer',
    description: 'Defeat a Boss Monster without taking a single hit.',
  },
  {
    id: 'campaign_ghost',
    title: 'Campaign Ghost',
    description: 'Clear the entire Campaign with zero damage taken.',
  },
  {
    id: 'flawless_streak_5',
    title: 'Steel Precision',
    description: 'Complete 5 flawless words in a row without mistakes.',
  },
  {
    id: 'rare_execution',
    title: 'Mythic Draw',
    description: 'Unleash a Rare Mythic sword move during combat.',
  },
  {
    id: 'parry_master',
    title: 'Parry Legend',
    description: 'Parry 5 incoming enemy attacks.',
  },
  {
    id: 'codex_50',
    title: 'Master of Blades',
    description: 'Execute 50 distinct sword moves.',
  },
  {
    id: 'codex_120',
    title: 'Grandmaster of 120',
    description: 'Unlock all 120 sword moves in the Codex.',
  },
  {
    id: 'speed_demon',
    title: 'Gale Hands',
    description: 'Finish a battle at 60+ WPM.',
  },
];

export function getAchievement(id: string): AchievementDef | undefined {
  return ACHIEVEMENTS.find((a) => a.id === id);
}
