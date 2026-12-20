import { describe, expect, it } from "vitest";
import { badges, newBadges } from "@/lib/badges";
import { newProgress, type Progress } from "@/lib/progress";

const withMissions = (ids: string[], streak?: Progress["streak"]): Progress => ({
  ...newProgress("Soul", "data_analyst"),
  completed: Object.fromEntries(ids.map((id) => [id, { completedAt: "2026-12-21T00:00:00Z", xpAwarded: 10 }])),
  ...(streak ? { streak } : {}),
});
const earned = (p: Progress) => badges.filter((b) => b.earned(p)).map((b) => b.id);

describe("badges", () => {
  it("a new player has none", () => {
    expect(earned(withMissions([]))).toEqual([]);
  });
  it("come from missions and the streak", () => {
    expect(earned(withMissions(["m01"]))).toEqual(["first-day"]);
    expect(earned(withMissions(["m01", "m02", "m03", "m04", "m05"]))).toEqual(["first-day", "promoted", "hello-database"]);
    expect(earned(withMissions(["boss01"]))).toEqual(["first-day", "promoted", "detective"]);
  });
  it("a 3-day streak stays earned after the streak ends", () => {
    expect(earned(withMissions([], { current: 3, longest: 3, playedToday: true, freezeUsed: false }))).toContain("on-a-roll");
    expect(earned(withMissions([], { current: 0, longest: 4, playedToday: false, freezeUsed: false }))).toContain("on-a-roll");
    expect(earned(withMissions([], { current: 2, longest: 2, playedToday: true, freezeUsed: false }))).not.toContain("on-a-roll");
  });
  it("newBadges lists only what was just earned", () => {
    expect(newBadges(withMissions(["m01", "m02", "m03"]), withMissions(["m01", "m02", "m03", "m04"])).map((b) => b.id)).toEqual(["promoted"]);
    expect(newBadges(withMissions(["m01"]), withMissions(["m01"]))).toEqual([]);
  });
  it("ids are unique", () => {
    expect(new Set(badges.map((b) => b.id)).size).toBe(badges.length);
  });
});
