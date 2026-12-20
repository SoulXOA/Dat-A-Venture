import { readFileSync } from "node:fs";
import initSqlJs from "sql.js";
import { describe, expect, it } from "vitest";
import { compareResults, isQueryResult } from "@/lib/sql-compare";
import { runSolutions } from "../scripts/build-sql-expected.mjs";

const stored = JSON.parse(readFileSync(new URL("../content/answer-keys/sql-expected.json", import.meta.url), "utf8"));

describe("stored SQL answers", () => {
  it("match the current data and solutions (run `npm run data:expected` if this fails)", () => {
    expect(JSON.parse(JSON.stringify(runSolutions()))).toEqual(stored);
  });
});

describe("comparing query results", () => {
  const expected = { columns: ["store_name", "city"], rows: [["Glenelg", "Adelaide"], ["Marion", "Adelaide"]] };

  it("accepts the same rows in any order", () => {
    const mine = { columns: ["store_name", "city"], rows: [["Marion", "Adelaide"], ["Glenelg", "Adelaide"]] };
    expect(compareResults(expected, mine, false, "ok").correct).toBe(true);
  });
  it("accepts columns in a different order or with different names", () => {
    const mine = { columns: ["c", "name"], rows: [["Adelaide", "Glenelg"], ["Adelaide", "Marion"]] };
    expect(compareResults(expected, mine, false, "ok").correct).toBe(true);
  });
  it("treats 25 and 25.0 as the same number", () => {
    const e = { columns: ["total"], rows: [[25]] };
    expect(compareResults(e, { columns: ["total"], rows: [[25.0]] }, false, "ok").correct).toBe(true);
  });
  it("explains a wrong number of columns", () => {
    const r = compareResults(expected, { columns: ["store_name"], rows: [["Glenelg"], ["Marion"]] }, false, "ok");
    expect(r).toEqual({ correct: false, feedback: expect.stringContaining("1 column") });
  });
  it("explains a wrong number of rows", () => {
    const r = compareResults(expected, { columns: ["a", "b"], rows: [["Glenelg", "Adelaide"]] }, false, "ok");
    expect(r).toEqual({ correct: false, feedback: expect.stringContaining("1 row") });
  });
  it("explains an empty result", () => {
    const r = compareResults(expected, { columns: ["a", "b"], rows: [] }, false, "ok");
    expect(r).toEqual({ correct: false, feedback: expect.stringContaining("no rows") });
  });
  it("spots right rows in the wrong order when order matters", () => {
    const mine = { columns: ["a", "b"], rows: [["Marion", "Adelaide"], ["Glenelg", "Adelaide"]] };
    expect(compareResults(expected, mine, true, "ok")).toEqual({ correct: false, feedback: expect.stringContaining("ORDER BY") });
  });
  it("rejects malformed or oversized submissions", () => {
    expect(isQueryResult({ columns: ["a"], rows: [[{}]] })).toBe(false);
    expect(isQueryResult({ columns: ["a"], rows: [["x", "y"]] })).toBe(false);
    expect(isQueryResult({ columns: ["a"], rows: Array.from({ length: 2001 }, () => [1]) })).toBe(false);
    expect(isQueryResult(expected)).toBe(true);
  });
});

describe("SoulMart data tells the boss-battle story", async () => {
  const SQL = await initSqlJs();
  const db = new SQL.Database();
  db.run(readFileSync(new URL("../public/data/soulmart.sql", import.meta.url), "utf8"));
  const one = (q: string) => db.exec(q)[0].values[0][0] as number;

  it("has the expected tables and sizes", () => {
    expect(one("SELECT COUNT(*) FROM stores")).toBe(25);
    expect(one("SELECT COUNT(*) FROM products")).toBe(40);
    expect(one("SELECT COUNT(*) FROM customers")).toBe(300);
  });

  it("Adelaide revenue falls about 18% from October to November", () => {
    const month = (m: string) =>
      one(`SELECT SUM(o.total) FROM orders o JOIN stores s ON s.store_id = o.store_id
           WHERE s.city = 'Adelaide' AND o.order_date LIKE '2026-${m}-%'`);
    const change = month("11") / month("10") - 1;
    expect(change).toBeGreaterThan(-0.19);
    expect(change).toBeLessThan(-0.17);
  });

  it("has customers who never ordered, for the LEFT JOIN mission", () => {
    expect(one("SELECT COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL")).toBeGreaterThanOrEqual(20);
  });

  // Facts that mission text states. If the data changes, these catch stale wording.
  it("mission text matches the data", () => {
    const m10 = JSON.parse(readFileSync(new URL("../content/answer-keys/m10.json", import.meta.url), "utf8"));
    expect(one("SELECT COUNT(*) FROM customers c LEFT JOIN orders o ON o.customer_id = c.customer_id WHERE o.order_id IS NULL")).toBe(m10.q3.correct);
    expect(db.exec("SELECT s.city FROM orders o JOIN stores s ON s.store_id = o.store_id GROUP BY s.city ORDER BY SUM(o.total) DESC LIMIT 1")[0].values[0][0]).toBe("Sydney");
    expect(db.exec("SELECT s.store_name FROM orders o JOIN stores s ON s.store_id = o.store_id GROUP BY s.store_id ORDER BY SUM(o.total) DESC LIMIT 1")[0].values[0][0]).toBe("Marion");
    expect(one("SELECT total FROM orders ORDER BY total DESC LIMIT 1")).toBe(1047);
  });

  it("the boss battle's answers match the data", () => {
    const boss = JSON.parse(readFileSync(new URL("../content/answer-keys/boss01.json", import.meta.url), "utf8"));
    const mission = JSON.parse(readFileSync(new URL("../content/missions/boss01.json", import.meta.url), "utf8"));
    const label = (q: string) => mission.questions.find((x: { id: string }) => x.id === q).options.find((o: { id: string }) => o.id === boss[q].correct).label;
    const adelaide = `FROM orders o JOIN stores s ON s.store_id = o.store_id JOIN products p ON p.product_id = o.product_id WHERE s.city = 'Adelaide'`;
    const change = `SUM(CASE WHEN o.order_date >= '2026-11-01' THEN o.total ELSE -o.total END)`;
    const oct = one(`SELECT SUM(o.total) ${adelaide} AND o.order_date < '2026-11-01'`);
    const nov = one(`SELECT SUM(o.total) ${adelaide} AND o.order_date >= '2026-11-01'`);
    expect(Math.round(((oct - nov) / oct) * 100)).toBe(boss.q2.correct);
    expect(db.exec(`SELECT p.category ${adelaide} GROUP BY p.category ORDER BY ${change} LIMIT 1`)[0].values[0][0]).toBe(label("q4"));
    expect(db.exec(`SELECT s.store_name ${adelaide} GROUP BY s.store_name ORDER BY ${change} LIMIT 1`)[0].values[0][0]).toBe(label("q6"));
    // The rest of the country grew, so the conclusion "losing customers everywhere" is wrong.
    const rest = (cond: string) => one(`SELECT SUM(o.total) FROM orders o JOIN stores s ON s.store_id = o.store_id WHERE s.city <> 'Adelaide' AND ${cond}`);
    expect(rest("o.order_date >= '2026-11-01'")).toBeGreaterThan(rest("o.order_date < '2026-11-01'"));
  });

  it("ordered questions have no ties at the cut-off, so any correct query gives one order", () => {
    // Top 3 prices, top 5 join dates and the top order must all be strictly decreasing, with no tie just past the LIMIT.
    for (const [col, table, n] of [["unit_price", "products", 3], ["joined_date", "customers", 5], ["total", "orders", 1]] as const) {
      const values = db.exec(`SELECT ${col} FROM ${table} ORDER BY ${col} DESC LIMIT ${n + 1}`)[0].values.map((r) => r[0]);
      expect(new Set(values).size).toBe(values.length);
    }
  });
});
