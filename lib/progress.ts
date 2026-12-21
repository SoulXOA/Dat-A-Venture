// The player's progress and the rules for changing it. Pure functions only:
// saving to the browser happens in lib/use-progress.ts.
import type { Contract, LadderRung, Rank } from "./types";

export type Progress = {
  version: 1;
  name: string;
  careerId: string;
  xp: number;
  completed: Record<string, { completedAt: string; xpAwarded: number }>;
  /** Which intern character the player chose. Older saves don't have one. */
  avatar?: Avatar;
  /** The rung of the ladder the player wants to reach. */
  goal?: string;
  /** Start-up or big corporation, chosen in the intro (D29). */
  pathway?: Pathway;
  /** The contract (job offer) accepted, and the rank it was accepted at. */
  contract?: { id: string; rank: string };
  /** Daily streak, worked out by the database. Signed-in players only. */
  streak?: Streak;
};

export type Streak = { current: number; longest: number; playedToday: boolean; freezeUsed: boolean };

/** Guests may play these missions; the rest need a free account (DECISIONS.md D5). */
// Casework's first case is open to guests too, so anyone can try a real case straight away.
export const GUEST_MISSIONS = ["m01", "m02", "case01"];

export type Avatar = "man" | "woman";
export const avatars: Avatar[] = ["man", "woman"];

export type Pathway = "startup" | "corporate";
export const pathways: Pathway[] = ["startup", "corporate"];

export function newProgress(
  name: string,
  careerId: string,
  extra: { avatar?: Avatar; goal?: string; pathway?: Pathway } = {},
): Progress {
  return { version: 1, name: name.trim().slice(0, 40), careerId, xp: 0, completed: {}, ...extra };
}

/** Fictional yearly salary for a rank on a contract, rounded to the nearest $500. */
export function salaryFor(ladder: LadderRung[], rank: string, contract: Contract): number {
  const base = ladder.find((rung) => rung.title === rank)?.salary ?? ladder[0].salary;
  return Math.round((base * contract.pay) / 500) * 500;
}

/** The contract in force, falling back to the first (most help) one. */
export function contractFor(contracts: Contract[], progress: Progress): Contract {
  return contracts.find((c) => c.id === progress.contract?.id) ?? contracts[0];
}

/**
 * True when the player has a new rank they haven't accepted an offer for yet,
 * including a brand-new player who hasn't signed the intern offer.
 */
export function needsOffer(ranks: Rank[], progress: Progress): boolean {
  return progress.contract?.rank !== currentRank(ranks, progress);
}

export function acceptOffer(ranks: Rank[], progress: Progress, contractId: string): Progress {
  return { ...progress, contract: { id: contractId, rank: currentRank(ranks, progress) } };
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
    p.completed !== null &&
    (p.avatar === undefined || avatars.includes(p.avatar)) &&
    (p.goal === undefined || typeof p.goal === "string") &&
    (p.pathway === undefined || pathways.includes(p.pathway)) &&
    (p.contract === undefined ||
      (typeof p.contract === "object" && p.contract !== null && typeof p.contract.id === "string" && typeof p.contract.rank === "string")) &&
    (p.streak === undefined || (typeof p.streak === "object" && p.streak !== null && typeof p.streak.current === "number"))
  );
}
