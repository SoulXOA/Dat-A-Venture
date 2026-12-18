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
 * Marks a mission complete. XP is only given the first time (brief §5):
 * replaying a mission is practice, so the XP doesn't change.
 */
export function completeMission(
  progress: Progress,
  missionId: string,
  xp: number,
  now: Date = new Date(),
): { progress: Progress; xpGained: number; isReplay: boolean } {
  if (progress.completed[missionId]) {
    return { progress, xpGained: 0, isReplay: true };
  }
  return {
    progress: {
      ...progress,
      xp: progress.xp + xp,
      completed: { ...progress.completed, [missionId]: { completedAt: now.toISOString(), xpAwarded: xp } },
    },
    xpGained: xp,
    isReplay: false,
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
