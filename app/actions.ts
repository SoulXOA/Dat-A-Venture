"use server";
// Server Functions: code that runs on the server but can be called from the
// browser. Checking answers here keeps the answer keys off players' devices.
import { grade, type GradeResult } from "@/lib/grade";
import { getAnswerKey, getExpectedResult } from "@/lib/server/answer-keys";
import { recordAttempt } from "@/lib/server/player";
import { compareResults, isQueryResult } from "@/lib/sql-compare";
import { currentUserId } from "@/lib/supabase/server";

/**
 * Signed-in players: save the graded answer against their current play, so
 * the database can award XP for it later. Guests' answers aren't stored.
 */
async function save(
  playId: unknown,
  missionId: string,
  questionId: string,
  attempt: { answer: unknown; correct: boolean; revealed: boolean },
) {
  if (typeof playId !== "string") return;
  const userId = await currentUserId();
  if (userId) await recordAttempt(userId, playId, missionId, questionId, attempt);
}

export async function checkAnswer(
  missionId: string,
  questionId: string,
  answer: string,
  playId?: string,
): Promise<GradeResult> {
  // Anyone can call this directly, so never trust the inputs.
  if (typeof missionId !== "string" || typeof questionId !== "string" || typeof answer !== "string") {
    return { correct: false, feedback: "Something went wrong. Please try again." };
  }
  const key = getAnswerKey(missionId, questionId);
  if (!key || key.type === "sql") return { correct: false, feedback: "That question doesn't exist." };
  const result = grade(key, answer);
  await save(playId, missionId, questionId, { answer: answer.slice(0, 500), correct: result.correct, revealed: false });
  return result;
}

export type RevealedAnswer =
  | { ok: true; type: "choice"; optionId: string; explanation: string }
  | { ok: true; type: "number" | "text"; value: string; explanation: string }
  | { ok: true; type: "sql"; query: string; explanation: string }
  | { ok: false };

/**
 * "Show answer" (after enough wrong tries for the player's contract). The
 * player gets no XP for a question they reveal: for signed-in players the
 * database records it, so the browser can't hide it.
 */
export async function revealAnswer(missionId: string, questionId: string, playId?: string): Promise<RevealedAnswer> {
  if (typeof missionId !== "string" || typeof questionId !== "string") return { ok: false };
  const key = getAnswerKey(missionId, questionId);
  if (!key) return { ok: false };
  await save(playId, missionId, questionId, { answer: null, correct: false, revealed: true });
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
export async function checkSqlAnswer(
  missionId: string,
  questionId: string,
  result: unknown,
  playId?: string,
): Promise<GradeResult> {
  if (typeof missionId !== "string" || typeof questionId !== "string") {
    return { correct: false, feedback: "Something went wrong. Please try again." };
  }
  const key = getAnswerKey(missionId, questionId);
  const expected = getExpectedResult(missionId, questionId);
  if (!key || key.type !== "sql" || !expected) return { correct: false, feedback: "That question doesn't exist." };
  if (!isQueryResult(result)) {
    return { correct: false, feedback: "That result is too big or not a table. Try a smaller query." };
  }
  const graded = compareResults(expected, result, key.ordered ?? false, key.explanation);
  await save(playId, missionId, questionId, { answer: null, correct: graded.correct, revealed: false });
  return graded;
}
