// The job offer: salaries, contracts and the new character and goal fields.
import { describe, expect, it } from "vitest";
import { contracts, ladder, ranks } from "@/lib/content";
import { acceptOffer, contractFor, isProgress, needsOffer, newProgress, salaryFor } from "@/lib/progress";

const intern = () => newProgress("Soul", "data-analyst", { avatar: "woman", goal: "Head of Analytics" });

describe("job offers", () => {
  it("a new player needs to accept the intern offer", () => {
    const p = intern();
    expect(needsOffer(ranks, p)).toBe(true);
    const signed = acceptOffer(ranks, p, "standard");
    expect(signed.contract).toEqual({ id: "standard", rank: "Data Intern" });
    expect(needsOffer(ranks, signed)).toBe(false);
  });

  it("a promotion brings a new offer", () => {
    const signed = acceptOffer(ranks, intern(), "guided");
    const promoted = { ...signed, completed: { m04: { completedAt: "2026-12-20T00:00:00Z", xpAwarded: 25 } } };
    expect(needsOffer(ranks, promoted)).toBe(true);
    expect(acceptOffer(ranks, promoted, "stretch").contract).toEqual({ id: "stretch", rank: "Junior Data Analyst" });
  });

  it("more pay always means less help", () => {
    for (let i = 1; i < contracts.length; i++) {
      expect(contracts[i].pay).toBeGreaterThan(contracts[i - 1].pay);
      expect(contracts[i].hintAfter).toBeGreaterThanOrEqual(contracts[i - 1].hintAfter);
      expect(contracts[i].revealAfter).toBeGreaterThan(contracts[i - 1].revealAfter);
    }
    for (const c of contracts) expect(c.revealAfter).toBeGreaterThan(c.hintAfter);
  });

  it("salaries rise with rank and contract, rounded to $500", () => {
    const [guided, , stretch] = contracts;
    expect(salaryFor(ladder, "Data Intern", guided)).toBe(45000);
    expect(salaryFor(ladder, "Data Intern", stretch)).toBe(58500);
    expect(salaryFor(ladder, "Junior Data Analyst", guided)).toBeGreaterThan(salaryFor(ladder, "Data Intern", stretch));
    for (const rung of ladder) expect(salaryFor(ladder, rung.title, stretch) % 500).toBe(0);
  });

  it("every Chapter 1 rank is on the salary ladder, in order", () => {
    const titles = ladder.map((r) => r.title);
    expect(ranks.map((r) => titles.indexOf(r.title))).toEqual([0, 1, 2]);
    for (let i = 1; i < ladder.length; i++) expect(ladder[i].salary).toBeGreaterThan(ladder[i - 1].salary);
  });

  it("an unknown contract falls back to the one with most help", () => {
    expect(contractFor(contracts, { ...intern(), contract: { id: "gold", rank: "Data Intern" } }).id).toBe("guided");
  });
});

describe("saved progress", () => {
  it("accepts old saves without a character, goal or contract", () => {
    expect(isProgress(newProgress("Soul", "data-analyst"))).toBe(true);
  });
  it("accepts the new fields and rejects bad ones", () => {
    expect(isProgress(acceptOffer(ranks, intern(), "guided"))).toBe(true);
    expect(isProgress({ ...intern(), avatar: "robot" })).toBe(false);
    expect(isProgress({ ...intern(), contract: "stretch" })).toBe(false);
  });
});
