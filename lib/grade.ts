// The answer checker. It's a plain function with no server or browser code in
// it, so it can be tested on its own (see lib/grade.test.ts).
import type { AnswerKey } from "./types";

export type GradeResult =
  | { correct: true; explanation: string }
  | { correct: false; feedback: string };

const MAX_ANSWER_LENGTH = 200;

/** Turns "$1,200.50" or " 1200.5 " into 1200.5. Returns null if it isn't a number. */
export function parseNumber(raw: string): number | null {
  const cleaned = raw.trim().replace(/[$,\s]/g, "");
  if (cleaned === "" || !/^-?\d*\.?\d+$/.test(cleaned)) return null;
  return Number(cleaned);
}

function normaliseText(raw: string): string {
  return raw.trim().toLowerCase().replace(/\s+/g, " ");
}

export function grade(key: AnswerKey, rawAnswer: string): GradeResult {
  const answer = String(rawAnswer ?? "").slice(0, MAX_ANSWER_LENGTH);

  if (key.type === "choice") {
    if (answer === key.correct) return { correct: true, explanation: key.explanation };
    return { correct: false, feedback: key.wrongFeedback?.[answer] ?? "Not quite. Have another look." };
  }

  if (key.type === "number") {
    const value = parseNumber(answer);
    if (value === null) return { correct: false, feedback: "Please enter a number, like 42 or 42.50." };
    const tolerance = key.tolerance ?? 0;
    if (Math.abs(value - key.correct) <= tolerance) return { correct: true, explanation: key.explanation };
    const mistake = key.mistakes?.find((m) => Math.abs(m.value - value) <= tolerance);
    return { correct: false, feedback: mistake?.feedback ?? "Not quite. Check your working and try again." };
  }

  if (key.type === "sql") {
    // SQL answers are checked with compareResults in lib/sql-compare.ts.
    return { correct: false, feedback: "This question needs a SQL query." };
  }

  const accepted = key.accepted.map(normaliseText);
  if (accepted.includes(normaliseText(answer))) return { correct: true, explanation: key.explanation };
  return { correct: false, feedback: "Not quite. Have another look." };
}
