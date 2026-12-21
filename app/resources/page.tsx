// /resources: free reference material written for Dat-A Venture.
import { SiteHeader } from "@/components/site-header";

export const metadata = { title: "Resources · Dat-A Venture" };

const sqlClauses: { clause: string; does: string; example: string }[] = [
  { clause: "FROM / JOIN", does: "Picks the tables and links them on a shared key.", example: "FROM orders o JOIN stores s ON s.store_id = o.store_id" },
  { clause: "WHERE", does: "Keeps only the rows you want, before any grouping.", example: "WHERE s.city = 'Adelaide'" },
  { clause: "GROUP BY", does: "Puts rows with the same value into one bucket.", example: "GROUP BY s.city" },
  { clause: "HAVING", does: "Filters the buckets, after grouping.", example: "HAVING SUM(o.total) > 1000" },
  { clause: "SELECT", does: "Chooses the columns and calculations to show.", example: "SELECT s.city, SUM(o.total) AS revenue" },
  { clause: "ORDER BY", does: "Sorts the result. DESC means biggest first.", example: "ORDER BY revenue DESC" },
  { clause: "LIMIT", does: "Keeps only the first few rows.", example: "LIMIT 5" },
];

const sqlTips = [
  "Write the clauses in this order: SELECT, FROM, JOIN, WHERE, GROUP BY, HAVING, ORDER BY, LIMIT. SQL runs them in the order of the table above.",
  "Every column in SELECT is either in GROUP BY or inside an aggregate like SUM or COUNT.",
  "COUNT(*) counts rows. COUNT(column) skips blanks (NULL). COUNT(DISTINCT column) counts different values.",
  "Text goes in single quotes: 'Adelaide'. Comparing with NULL needs IS NULL, never = NULL.",
  "A LEFT JOIN keeps every row from the first table, even with no match. Add WHERE right_table.id IS NULL to find the rows with no match.",
  "Check your row count. If a JOIN suddenly gives more rows than you expected, a key probably isn't unique.",
];

const glossary: { term: string; meaning: string }[] = [
  { term: "Aggregate", meaning: "One number that summarises many rows, such as a total, count or average." },
  { term: "Average order value (AOV)", meaning: "Revenue divided by the number of orders. It shows how much a typical order is worth." },
  { term: "Baseline", meaning: "The \"before\" number you compare a change against." },
  { term: "Cohort", meaning: "A group of customers who share a starting point, such as everyone who signed up in October." },
  { term: "Control group", meaning: "A similar group that doesn't get a change, so you can see what the change itself did." },
  { term: "Conversion rate", meaning: "The share of people who take a step, such as sign-ups who place an order." },
  { term: "Correlation", meaning: "Two things moving together. It doesn't prove that one causes the other." },
  { term: "Dimension", meaning: "A column you slice by, such as state, category or month." },
  { term: "Granularity", meaning: "What one row means: one order, one day or one customer." },
  { term: "KPI", meaning: "Key performance indicator: one of the few numbers a team watches most closely." },
  { term: "Measure", meaning: "A number you add up or average, such as revenue or quantity." },
  { term: "Outlier", meaning: "A value far from the rest. Check it before you trust it or remove it." },
  { term: "Primary key", meaning: "A column that identifies each row uniquely, such as order_id." },
  { term: "Sample size", meaning: "How many people or rows a number is based on. Small samples swing by chance." },
  { term: "YoY / MoM", meaning: "Year on year and month on month: a change compared with the same period last year, or last month." },
];

const interview: { q: string; how: string }[] = [
  {
    q: "Walk me through a time you found an insight in data.",
    how: "Use the situation, task, action, result structure. Name the question, the data, what you checked, what you found and what changed because of it. The Disappearing Revenue boss battle and the Loyalty Pilot case are both good practice stories.",
  },
  {
    q: "What's the difference between WHERE and HAVING?",
    how: "WHERE filters rows before grouping; HAVING filters groups after aggregation. Give a one-line example of each.",
  },
  {
    q: "Revenue dropped 18% last month. How would you investigate?",
    how: "Confirm the number first, then break it down: by region, product, channel and customer type. Separate volume from price. Finish with what the data can and can't tell you about why.",
  },
  {
    q: "How do you explain a technical finding to a non-technical manager?",
    how: "Lead with the decision it supports, give one number that matters, show one simple chart, and state the main caveat in plain words.",
  },
  {
    q: "When would you use a LEFT JOIN instead of an INNER JOIN?",
    how: "When you need every row from the first table, including those with no match, such as customers who never ordered.",
  },
  {
    q: "A stakeholder disagrees with your analysis. What do you do?",
    how: "Take their point seriously, check whether it answers the agreed question, and show the evidence. If they're right, update the analysis.",
  },
];

export default function ResourcesPage() {
  return (
    <>
      <SiteHeader />
      <main className="mx-auto w-full max-w-5xl px-5 py-12">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-ember">Resources</p>
        <h1 className="mt-3 font-display text-4xl font-bold tracking-tight">References for working analysts</h1>
        <p className="mt-4 max-w-2xl text-lg text-ink/80">Written for Dat-A Venture. Keep this page open beside a mission.</p>
        <nav aria-label="On this page" className="mt-6 flex flex-wrap gap-3 text-sm font-semibold">
          <a href="#sql" className="rounded-lg bg-white px-4 py-2 ring-1 ring-line hover:ring-ember">
            SQL cheat sheet
          </a>
          <a href="#glossary" className="rounded-lg bg-white px-4 py-2 ring-1 ring-line hover:ring-ember">
            Glossary
          </a>
          <a href="#interview" className="rounded-lg bg-white px-4 py-2 ring-1 ring-line hover:ring-ember">
            Interview practice
          </a>
        </nav>

        <section id="sql" aria-labelledby="sql-h" className="mt-14 scroll-mt-6">
          <h2 id="sql-h" className="font-display text-2xl font-semibold">
            SQL cheat sheet
          </h2>
          <p className="mt-2 text-ink/80">The clauses from Chapter 1, in the order SQL works through them.</p>
          <div className="mt-6 overflow-x-auto rounded-2xl bg-white ring-1 ring-line">
            <table className="w-full text-left text-sm">
              <thead className="bg-mist text-xs uppercase tracking-wider text-ink/60">
                <tr>
                  <th scope="col" className="px-4 py-3">
                    Step
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Clause
                  </th>
                  <th scope="col" className="px-4 py-3">
                    What it does
                  </th>
                  <th scope="col" className="px-4 py-3">
                    Example
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {sqlClauses.map((c, i) => (
                  <tr key={c.clause}>
                    <td className="px-4 py-3 tabular-nums text-ink/60">{i + 1}</td>
                    <td className="px-4 py-3 font-mono font-semibold">{c.clause}</td>
                    <td className="px-4 py-3">{c.does}</td>
                    <td className="px-4 py-3 font-mono text-xs">{c.example}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <ul className="mt-6 space-y-2">
            {sqlTips.map((t) => (
              <li key={t} className="flex gap-2 leading-relaxed">
                <span aria-hidden="true" className="text-ember">
                  ›
                </span>
                {t}
              </li>
            ))}
          </ul>
        </section>

        <section id="glossary" aria-labelledby="glossary-h" className="mt-16 scroll-mt-6">
          <h2 id="glossary-h" className="font-display text-2xl font-semibold">
            Analyst&apos;s glossary
          </h2>
          <dl className="mt-6 grid gap-x-8 gap-y-4 sm:grid-cols-2">
            {glossary.map((g) => (
              <div key={g.term} className="rounded-xl bg-white p-4 ring-1 ring-line">
                <dt className="font-semibold">{g.term}</dt>
                <dd className="mt-1 text-sm leading-relaxed text-ink/80">{g.meaning}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="interview" aria-labelledby="interview-h" className="mt-16 scroll-mt-6">
          <h2 id="interview-h" className="font-display text-2xl font-semibold">
            Interview practice
          </h2>
          <p className="mt-2 text-ink/80">Questions junior analysts often get, and how to shape an answer. Say it out loud before you read the tip.</p>
          <div className="mt-6 divide-y divide-line rounded-2xl bg-white ring-1 ring-line">
            {interview.map((item) => (
              <details key={item.q} className="group px-5 py-4">
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-semibold">
                  {item.q}
                  <span aria-hidden="true" className="text-ember transition-transform group-open:rotate-45">
                    +
                  </span>
                </summary>
                <p className="mt-2 leading-relaxed text-ink/80">{item.how}</p>
              </details>
            ))}
          </div>
        </section>
      </main>
    </>
  );
}
