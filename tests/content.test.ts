// Guards against content mistakes: every question needs an answer key, and
// every multiple-choice answer must be one of the options shown.
import { readdirSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { cases, getMission, isCase, missionOrder, playableMissionIds } from "@/lib/content";
import type { AnswerKey } from "@/lib/types";

const sqlExpected = JSON.parse(readFileSync(new URL("../content/answer-keys/sql-expected.json", import.meta.url), "utf8"));
const read = (path: string) => JSON.parse(readFileSync(new URL(`../content/${path}`, import.meta.url), "utf8"));

describe("content", () => {
  it("every mission file is registered", () => {
    const files = readdirSync(new URL("../content/missions", import.meta.url)).map((f) => f.replace(".json", ""));
    expect(playableMissionIds().sort()).toEqual(files.sort());
  });

  it("mission ids are unique", () => {
    const ids = missionOrder.map((m) => m.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  for (const id of playableMissionIds()) {
    describe(id, () => {
      const mission = getMission(id)!;
      const keys: Record<string, AnswerKey> = read(`answer-keys/${id}.json`);

      it("is in the chapter or Casework", () =>
        expect(missionOrder.some((m) => m.id === id) || cases.some((c) => c.id === id)).toBe(true));

      if (isCase(id)) {
        it("is marked as a case and guides every step", () => {
          expect(mission.kind).toBe("case");
          for (const q of mission.questions) expect(q.guide?.length ?? 0).toBeGreaterThan(40);
        });
      }

      it("has exactly one answer key per question", () => {
        expect(Object.keys(keys).sort()).toEqual(mission.questions.map((q) => q.id).sort());
      });

      for (const question of mission.questions) {
        it(`${question.id}: key matches the question`, () => {
          const key = keys[question.id];
          expect(key.type).toBe(question.type);
          expect(question.hint.length).toBeGreaterThan(0);
          if (key.type === "sql") {
            expect(sqlExpected[id]?.[question.id], "run npm run data:expected").toBeDefined();
            expect(mission.tables?.length).toBeGreaterThan(0);
          }
          if (key.type === "choice") {
            const optionIds = question.options!.map((o) => o.id);
            expect(optionIds).toContain(key.correct);
            for (const wrong of Object.keys(key.wrongFeedback ?? {})) expect(optionIds).toContain(wrong);
          }
        });
      }
    });
  }
});
