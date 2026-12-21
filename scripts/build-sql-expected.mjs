// Runs every SQL question's solution against SoulMart's data and stores the
// result in content/answer-keys/sql-expected.json, which the server uses to
// check players' answers. Run after changing data or a solution:
//   npm run data:expected
// (tests/sql.test.ts fails if this file is out of date.)
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import initSqlJs from "sql.js";

const root = new URL("../", import.meta.url);
const SQL = await initSqlJs();

export function runSolutions() {
  const db = new SQL.Database();
  db.run(readFileSync(new URL("public/data/soulmart.sql", root), "utf8"));
  const out = {};
  const dir = new URL("content/answer-keys/", root);
  for (const file of readdirSync(dir).filter((f) => /^(m|boss|case)\d+\.json$/.test(f)).sort()) {
    const keys = JSON.parse(readFileSync(new URL(file, dir), "utf8"));
    for (const [questionId, key] of Object.entries(keys)) {
      if (key.type !== "sql") continue;
      const [result] = db.exec(key.solution);
      const missionId = file.replace(".json", "");
      out[missionId] ??= {};
      out[missionId][questionId] = { columns: result.columns, rows: result.values };
    }
  }
  db.close();
  return out;
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(/[\\/]/).pop())) {
  const out = runSolutions();
  writeFileSync(new URL("content/answer-keys/sql-expected.json", root), JSON.stringify(out, null, 1) + "\n");
  console.log("Wrote expected results for:", Object.entries(out).map(([m, q]) => `${m} (${Object.keys(q).join(", ")})`).join("; "));
}
