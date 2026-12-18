"use server";
// Server Functions: code that runs on the server but can be called from the
// browser. Checking answers here keeps the answer keys off players' devices.
import { grade, type GradeResult } from "@/lib/grade";
import { getAnswerKey } from "@/lib/server/answer-keys";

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
  if (!key) return { correct: false, feedback: "That question doesn't exist." };
  return grade(key, answer);
}
