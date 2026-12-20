// Player levels and titles (see DECISIONS.md D14).
// Level n needs 15 × n × (n − 1) XP in total: L2 = 30, L3 = 90, L4 = 180 ...

export function xpForLevel(level: number): number {
  return 15 * level * (level - 1);
}

export function levelFromXp(xp: number): number {
  let level = 1;
  while (xp >= xpForLevel(level + 1)) level++;
  return level;
}

const titles: { from: number; title: string }[] = [
  { from: 51, title: "Master of Insights" },
  { from: 36, title: "Data Strategist" },
  { from: 21, title: "Professional Analyst" },
  { from: 11, title: "Skilled Investigator" },
  { from: 6, title: "Data Apprentice" },
  { from: 1, title: "Rookie Explorer" },
];

export function titleForLevel(level: number): string {
  return titles.find((t) => level >= t.from)!.title;
}

/** How far through the current level the player is, from 0 to 1. */
export function levelProgress(xp: number): { level: number; into: number; needed: number; fraction: number } {
  const level = levelFromXp(xp);
  const start = xpForLevel(level);
  const needed = xpForLevel(level + 1) - start;
  const into = xp - start;
  return { level, into, needed, fraction: into / needed };
}
