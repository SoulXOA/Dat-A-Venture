import { describe, expect, it } from "vitest";
import { completeMission, currentRank, isProgress, isUnlocked, newProgress } from "@/lib/progress";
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

describe("unlocking", () => {
  it("only the first mission is open at the start", () => {
    const p = newProgress("Soul", "data_analyst");
    expect(order.map((id) => isUnlocked(order, id, p))).toEqual([true, false, false]);
  });
  it("finishing a mission opens the next one", () => {
    const p = completeMission(newProgress("Soul", "data_analyst"), "m01", 10).progress;
    expect(order.map((id) => isUnlocked(order, id, p))).toEqual([true, true, false]);
  });
  it("unknown missions are never open", () => {
    expect(isUnlocked(order, "m99", newProgress("Soul", "data_analyst"))).toBe(false);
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
