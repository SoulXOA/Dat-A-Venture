"use server";
// Server Functions: code that runs on the server but can be called from the
// browser. Checking answers here keeps the answer keys off players' devices.
import { grade, type GradeResult } from "@/lib/grade";
import { getAnswerKey, getExpectedResult } from "@/lib/server/answer-keys";
import { compareResults, isQueryResult } from "@/lib/sql-compare";

export async function checkAnswer(
  missionId: string,
  questionId: string,
  answer: string,
): Promise<GradeResult> {
  // Anyone can call this directly, so never trust the inputs.
  if (typeof missionId !== "string" || typeof questionId !== "string" || typeof answer !== "string") {
    return { correct: false, feedback: "Something went wrong. Please try again." };
  }
  const key = getAnswerKey(missionId, questionId);
  if (!key || key.type === "sql") return { correct: false, feedback: "That question doesn't exist." };
  return grade(key, answer);
}

export type RevealedAnswer =
  | { ok: true; type: "choice"; optionId: string; explanation: string }
  | { ok: true; type: "number" | "text"; value: string; explanation: string }
  | { ok: true; type: "sql"; query: string; explanation: string }
  | { ok: false };

/**
 * "Show answer" (after 3 wrong tries). The player gets no XP for a question
 * they reveal; the browser tracks that until accounts arrive in Milestone 4.
 */
export async function revealAnswer(missionId: string, questionId: string): Promise<RevealedAnswer> {
  if (typeof missionId !== "string" || typeof questionId !== "string") return { ok: false };
  const key = getAnswerKey(missionId, questionId);
  if (!key) return { ok: false };
  switch (key.type) {
    case "choice":
      return { ok: true, type: "choice", optionId: key.correct, explanation: key.explanation };
    case "number":
      return { ok: true, type: "number", value: String(key.correct), explanation: key.explanation };
    case "text":
      return { ok: true, type: "text", value: key.accepted[0], explanation: key.explanation };
    case "sql":
      return { ok: true, type: "sql", query: key.solution, explanation: key.explanation };
  }
}

/**
 * SQL questions: the player's query runs in their browser, and the result
 * (not the query) is sent here to be compared with the stored answer.
 */
export async function checkSqlAnswer(missionId: string, questionId: string, result: unknown): Promise<GradeResult> {
  if (typeof missionId !== "string" || typeof questionId !== "string") {
    return { correct: false, feedback: "Something went wrong. Please try again." };
  }
  const key = getAnswerKey(missionId, questionId);
  const expected = getExpectedResult(missionId, questionId);
  if (!key || key.type !== "sql" || !expected) return { correct: false, feedback: "That question doesn't exist." };
  if (!isQueryResult(result)) {
    return { correct: false, feedback: "That result is too big or not a table. Try a smaller query." };
  }
  return compareResults(expected, result, key.ordered ?? false, key.explanation);
}
