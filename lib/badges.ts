// Badges are worked out from progress, never stored, so they can't drift out
// of step with it (DECISIONS.md D27). Adding one: add it here, with a test.
import type { Progress } from "./progress";

export type Badge = {
  id: string;
  icon: string;
  title: string;
  /** How to earn it, shown while it's still locked. */
  howTo: string;
  earned: (p: Progress) => boolean;
};

const done = (p: Progress, missionId: string) => Boolean(p.completed[missionId]);

export const badges: Badge[] = [
  { id: "first-day", icon: "🎯", title: "First day done", howTo: "Finish any mission.", earned: (p) => Object.keys(p.completed).length > 0 },
  // Mission 4 and the boss both bring a promotion; players can jump straight to the boss.
  { id: "promoted", icon: "📈", title: "Promoted!", howTo: "Earn your first promotion (Mission 4).", earned: (p) => done(p, "m04") || done(p, "boss01") },
  { id: "hello-database", icon: "💾", title: "Hello, database", howTo: "Write your first SQL in Mission 5.", earned: (p) => done(p, "m05") },
  {
    id: "on-a-roll",
    icon: "🔥",
    title: "On a roll",
    howTo: "Play 3 days in a row (with an account).",
    earned: (p) => Math.max(p.streak?.current ?? 0, p.streak?.longest ?? 0) >= 3,
  },
  { id: "detective", icon: "🕵️", title: "Revenue detective", howTo: "Beat the boss: The Disappearing Revenue.", earned: (p) => done(p, "boss01") },
];

/** Badges in `after` that weren't earned in `before`. */
export function newBadges(before: Progress, after: Progress): Badge[] {
  return badges.filter((b) => b.earned(after) && !b.earned(before));
}
