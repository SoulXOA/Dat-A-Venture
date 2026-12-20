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
