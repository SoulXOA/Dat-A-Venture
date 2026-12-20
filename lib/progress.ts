// The player's progress and the rules for changing it. Pure functions only:
// saving to the browser happens in lib/use-progress.ts.
import type { Rank } from "./types";

export type Progress = {
  version: 1;
  name: string;
  careerId: string;
  xp: number;
  completed: Record<string, { completedAt: string; xpAwarded: number }>;
};

export function newProgress(name: string, careerId: string): Progress {
  return { version: 1, name: name.trim().slice(0, 40), careerId, xp: 0, completed: {} };
}

/**
 * XP earned for one play of a mission. Questions where the player used
 * "Show answer" earn nothing, so the mission's XP is shared out over the
 * questions they solved themselves (DECISIONS.md D21).
 */
export function earnedXp(missionXp: number, questionCount: number, revealedCount: number): number {
  if (questionCount <= 0) return 0;
  const solved = Math.max(0, questionCount - revealedCount);
  return Math.floor((missionXp * solved) / questionCount);
}

/**
 * Marks a mission complete and adds XP. A mission never pays more than its
 * full XP in total (brief §5): replays are practice, but a replay can earn
 * back XP that was missed by using "Show answer" the first time.
 */
export function completeMission(
  progress: Progress,
  missionId: string,
  earned: number,
  now: Date = new Date(),
): { progress: Progress; xpGained: number; isReplay: boolean } {
  const previous = progress.completed[missionId];
  const alreadyAwarded = previous?.xpAwarded ?? 0;
  const xpGained = Math.max(0, earned - alreadyAwarded);
  if (previous && xpGained === 0) {
    return { progress, xpGained: 0, isReplay: true };
  }
  return {
    progress: {
      ...progress,
      xp: progress.xp + xpGained,
      completed: {
        ...progress.completed,
        [missionId]: { completedAt: previous?.completedAt ?? now.toISOString(), xpAwarded: alreadyAwarded + xpGained },
      },
    },
    xpGained,
    isReplay: Boolean(previous),
  };
}

/**
 * Every mission is open, so experienced players can jump ahead (DECISIONS.md D18).
 * The map recommends the first mission the player hasn't finished yet.
 */
export function recommendedNext(order: string[], progress: Progress): string | undefined {
  return order.find((id) => !progress.completed[id]);
}

/** The highest rank whose unlocking mission has been completed. */
export function currentRank(ranks: Rank[], progress: Progress): string {
  let title = ranks[0].title;
  for (const rank of ranks) {
    if (rank.unlockedBy === null || progress.completed[rank.unlockedBy]) title = rank.title;
  }
  return title;
}

/** Checks that data read back from the browser looks like real progress. */
export function isProgress(value: unknown): value is Progress {
  const p = value as Progress;
  return (
    typeof p === "object" &&
    p !== null &&
    p.version === 1 &&
    typeof p.name === "string" &&
    typeof p.careerId === "string" &&
    typeof p.xp === "number" &&
    typeof p.completed === "object" &&
    p.completed !== null
  );
}
