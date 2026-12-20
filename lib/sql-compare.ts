// Compares the result of a player's SQL query with the expected result.
// We check the *result*, not the query text, so any correct query passes
// (brief §12). Column names and column order don't matter; the values do.
import type { GradeResult } from "./grade";
import type { QueryResult } from "./types";

export const MAX_RESULT_ROWS = 2000;
export const MAX_RESULT_COLUMNS = 50;

function cell(value: unknown): string {
  if (value === null || value === undefined) return "NULL";
  if (typeof value === "number") return String(Math.round(value * 100) / 100);
  return String(value).trim();
}

/** One row as text with its values sorted, so column order doesn't matter. */
function rowKey(row: unknown[]): string {
  return row.map(cell).sort().join("\u0001");
}

export function isQueryResult(value: unknown): value is QueryResult {
  const r = value as QueryResult;
  return (
    typeof r === "object" &&
    r !== null &&
    Array.isArray(r.columns) &&
    Array.isArray(r.rows) &&
    r.columns.length <= MAX_RESULT_COLUMNS &&
    r.rows.length <= MAX_RESULT_ROWS &&
    r.rows.every(
      (row) =>
        Array.isArray(row) &&
        row.length === r.columns.length &&
        row.every((v) => v === null || typeof v === "string" || typeof v === "number"),
    )
  );
}

export function compareResults(
  expected: QueryResult,
  submitted: QueryResult,
  ordered: boolean,
  explanation: string,
): GradeResult {
  if (submitted.columns.length === 0) {
    return { correct: false, feedback: "Your query didn't return a table. Start it with SELECT." };
  }
  if (submitted.rows.length === 0 && expected.rows.length > 0) {
    return {
      correct: false,
      feedback:
        "Your query returned no rows, so your WHERE condition is too strict. Text in quotes must match exactly, including capital letters.",
    };
  }
  if (submitted.columns.length !== expected.columns.length) {
    return {
      correct: false,
      feedback: `Your result has ${submitted.columns.length} column${submitted.columns.length === 1 ? "" : "s"}, but the answer has ${expected.columns.length}. Check which columns you put after SELECT.`,
    };
  }
  if (submitted.rows.length !== expected.rows.length) {
    return {
      correct: false,
      feedback: `Your result has ${submitted.rows.length} row${submitted.rows.length === 1 ? "" : "s"}, but the answer has ${expected.rows.length}. Check how you filter (WHERE), group (GROUP BY) or limit (LIMIT) the rows.`,
    };
  }
  const mine = submitted.rows.map(rowKey);
  const theirs = expected.rows.map(rowKey);
  if (!ordered) {
    mine.sort();
    theirs.sort();
  }
  const same = mine.every((key, i) => key === theirs[i]);
  if (same) return { correct: true, explanation };

  if (ordered) {
    const sameRowsAnyOrder = [...mine].sort().every((key, i) => key === [...theirs].sort()[i]);
    if (sameRowsAnyOrder) {
      return { correct: false, feedback: "You have the right rows, but in the wrong order. Check your ORDER BY." };
    }
  }
  return {
    correct: false,
    feedback: "Right number of rows and columns, but some values are different. Check the columns you chose and your conditions.",
  };
}
