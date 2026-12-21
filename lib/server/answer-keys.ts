// Answer keys. "server-only" makes the build fail if any browser code tries to
// import this file, so players can't read the answers in their browser.
import "server-only";
import m01 from "@/content/answer-keys/m01.json";
import m02 from "@/content/answer-keys/m02.json";
import m03 from "@/content/answer-keys/m03.json";
import m04 from "@/content/answer-keys/m04.json";
import m05 from "@/content/answer-keys/m05.json";
import m06 from "@/content/answer-keys/m06.json";
import m07 from "@/content/answer-keys/m07.json";
import m08 from "@/content/answer-keys/m08.json";
import m09 from "@/content/answer-keys/m09.json";
import m10 from "@/content/answer-keys/m10.json";
import boss01 from "@/content/answer-keys/boss01.json";
import case01 from "@/content/answer-keys/case01.json";
import sqlExpected from "@/content/answer-keys/sql-expected.json";
import type { AnswerKey, QueryResult } from "@/lib/types";

const keys: Record<string, Record<string, AnswerKey>> = {
  m01: m01 as Record<string, AnswerKey>,
  m02: m02 as Record<string, AnswerKey>,
  m03: m03 as Record<string, AnswerKey>,
  m04: m04 as Record<string, AnswerKey>,
  m05: m05 as Record<string, AnswerKey>,
  m06: m06 as Record<string, AnswerKey>,
  m07: m07 as Record<string, AnswerKey>,
  m08: m08 as Record<string, AnswerKey>,
  m09: m09 as Record<string, AnswerKey>,
  m10: m10 as Record<string, AnswerKey>,
  boss01: boss01 as Record<string, AnswerKey>,
  case01: case01 as Record<string, AnswerKey>,
};

export function getAnswerKey(missionId: string, questionId: string): AnswerKey | undefined {
  return keys[missionId]?.[questionId];
}

/** The stored result of each SQL question's solution (built by `npm run data:expected`). */
export function getExpectedResult(missionId: string, questionId: string): QueryResult | undefined {
  return (sqlExpected as Record<string, Record<string, QueryResult>>)[missionId]?.[questionId];
}
