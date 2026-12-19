"use client";
// Runs players' SQL in their own browser with sql.js (SQLite compiled to
// WebAssembly). Each query runs on a fresh copy of SoulMart's data, so a
// player can't break anything, even with DELETE or DROP TABLE.
import type { Database, SqlJsStatic } from "sql.js";
import { MAX_RESULT_COLUMNS, MAX_RESULT_ROWS } from "./sql-compare";
import type { QueryResult } from "./types";

let ready: Promise<{ SQL: SqlJsStatic; bytes: Uint8Array }> | null = null;

function load() {
  ready ??= (async () => {
    const initSqlJs = (await import("sql.js")).default;
    const [SQL, script] = await Promise.all([
      initSqlJs({ locateFile: () => "/sql-wasm-browser.wasm" }),
      fetch("/data/soulmart.sql").then((r) => {
        if (!r.ok) throw new Error("Couldn't load SoulMart's data.");
        return r.text();
      }),
    ]);
    const db = new SQL.Database();
    db.run(script);
    const bytes = db.export();
    db.close();
    return { SQL, bytes };
  })();
  return ready;
}

/** Start downloading the database early, e.g. when a SQL mission opens. */
export function preloadDatabase() {
  load().catch(() => {
    ready = null;
  });
}

export type RunOutcome = { ok: true; result: QueryResult } | { ok: false; error: string };

export async function runQuery(query: string): Promise<RunOutcome> {
  let db: Database | null = null;
  try {
    const { SQL, bytes } = await load();
    db = new SQL.Database(bytes);
    // Run each statement; keep the last one that returns a table. Reading the
    // column names from the statement means an empty result still has columns.
    let last: QueryResult | null = null;
    for (const statement of db.iterateStatements(query)) {
      const columns = statement.getColumnNames();
      const rows: QueryResult["rows"] = [];
      while (statement.step()) {
        if (rows.length >= MAX_RESULT_ROWS) {
          statement.free();
          return { ok: false, error: `That query returns more than ${MAX_RESULT_ROWS} rows. Add a WHERE to narrow it down.` };
        }
        rows.push(statement.get().map((v) => (v instanceof Uint8Array ? "[binary]" : v)));
      }
      if (columns.length > 0) last = { columns, rows };
    }
    if (!last) return { ok: true, result: { columns: [], rows: [] } };
    if (last.columns.length > MAX_RESULT_COLUMNS) {
      return { ok: false, error: `That query returns more than ${MAX_RESULT_COLUMNS} columns. Choose fewer columns.` };
    }
    return { ok: true, result: last };
  } catch (error) {
    return { ok: false, error: friendlyError(error instanceof Error ? error.message : String(error)) };
  } finally {
    db?.close();
  }
}

/** Turns SQLite's error messages into something a beginner can act on. */
export function friendlyError(message: string): string {
  const noTable = message.match(/no such table: (\S+)/);
  if (noTable) return `There's no table called "${noTable[1]}". Check the table names in the list.`;
  const noColumn = message.match(/no such column: (\S+)/);
  if (noColumn) return `There's no column called "${noColumn[1]}". Check the spelling, and put text values in 'single quotes'.`;
  if (/syntax error/.test(message)) return `SQL couldn't read that query (${message}). Check commas, quotes and keyword spelling.`;
  if (/incomplete input/.test(message)) return "The query looks unfinished. Is something missing at the end?";
  return message;
}
