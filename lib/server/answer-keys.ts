// Answer keys. "server-only" makes the build fail if any browser code tries to
// import this file, so players can't read the answers in their browser.
import "server-only";
import m01 from "@/content/answer-keys/m01.json";
import m02 from "@/content/answer-keys/m02.json";
import type { AnswerKey } from "@/lib/types";

const keys: Record<string, Record<string, AnswerKey>> = {
  m01: m01 as Record<string, AnswerKey>,
  m02: m02 as Record<string, AnswerKey>,
};

export function getAnswerKey(missionId: string, questionId: string): AnswerKey | undefined {
  return keys[missionId]?.[questionId];
}
