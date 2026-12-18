import { describe, expect, it } from "vitest";
import { completeMission, currentRank, isProgress, newProgress, recommendedNext } from "@/lib/progress";
import { levelFromXp, titleForLevel, xpForLevel } from "@/lib/levels";

const order = ["m01", "m02", "m03"];
const ranks = [
  { title: "Data Intern", unlockedBy: null },
  { title: "Junior Data Analyst", unlockedBy: "m02" },
];

describe("completing missions", () => {
  it("awards XP the first time", () => {
    const result = completeMission(newProgress("Soul", "data_analyst"), "m01", 10);
    expect(result.xpGained).toBe(10);
    expect(result.progress.xp).toBe(10);
    expect(result.isReplay).toBe(false);
  });

  it("does not award XP twice for the same mission", () => {
    const once = completeMission(newProgress("Soul", "data_analyst"), "m01", 10).progress;
    const twice = completeMission(once, "m01", 10);
    expect(twice.xpGained).toBe(0);
    expect(twice.isReplay).toBe(true);
    expect(twice.progress.xp).toBe(10);
  });
});

describe("recommended next mission", () => {
  it("is the first mission at the start", () => {
    expect(recommendedNext(order, newProgress("Soul", "data_analyst"))).toBe("m01");
  });
  it("is the first unfinished mission, even after jumping ahead", () => {
    const p = completeMission(newProgress("Soul", "data_analyst"), "m03", 25).progress;
    expect(recommendedNext(order, p)).toBe("m01");
    const q = completeMission(p, "m01", 10).progress;
    expect(recommendedNext(order, q)).toBe("m02");
  });
  it("is nothing once everything is finished", () => {
    let p = newProgress("Soul", "data_analyst");
    for (const id of order) p = completeMission(p, id, 10).progress;
    expect(recommendedNext(order, p)).toBeUndefined();
  });
});

describe("ranks and levels", () => {
  it("starts as an intern and is promoted after the unlocking mission", () => {
    let p = newProgress("Soul", "data_analyst");
    expect(currentRank(ranks, p)).toBe("Data Intern");
    p = completeMission(p, "m01", 10).progress;
    p = completeMission(p, "m02", 25).progress;
    expect(currentRank(ranks, p)).toBe("Junior Data Analyst");
  });

  it("follows the 15 × n × (n − 1) curve", () => {
    expect([2, 3, 4, 5, 6].map(xpForLevel)).toEqual([30, 90, 180, 300, 450]);
    expect(levelFromXp(0)).toBe(1);
    expect(levelFromXp(29)).toBe(1);
    expect(levelFromXp(30)).toBe(2);
    expect(levelFromXp(535)).toBe(6);
    expect(titleForLevel(6)).toBe("Data Apprentice");
  });
});

describe("reading saved progress", () => {
  it("accepts real progress and rejects junk", () => {
    expect(isProgress(newProgress("Soul", "data_analyst"))).toBe(true);
    expect(isProgress({ xp: "lots" })).toBe(false);
    expect(isProgress(null)).toBe(false);
  });
});
