import type { QueryResult } from "@/lib/types";

const SHOW_ROWS = 50;

// Shows the result of the player's query as a table.
export function QueryResultTable({ result }: { result: QueryResult }) {
  if (result.columns.length === 0) return <p className="text-sm">The query ran but didn&apos;t return a table.</p>;
  return (
    <div>
      <p className="mb-1 text-sm font-semibold text-ink/70">
        {result.rows.length} row{result.rows.length === 1 ? "" : "s"}
        {result.rows.length > SHOW_ROWS ? ` (showing the first ${SHOW_ROWS})` : ""}
      </p>
      <div className="max-h-80 overflow-auto rounded-xl bg-white ring-1 ring-ink/10" tabIndex={0} role="region" aria-label="Query result">
        <table className="w-full min-w-max text-left text-sm">
          <thead className="sticky top-0 bg-white">
            <tr className="border-b border-ink/10">
              {result.columns.map((c, i) => (
                <th key={i} scope="col" className="px-3 py-2 font-mono font-semibold">
                  {c}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {result.rows.length === 0 && (
              <tr>
                <td colSpan={result.columns.length} className="px-3 py-2 text-ink/60">
                  No rows matched.
                </td>
              </tr>
            )}
            {result.rows.slice(0, SHOW_ROWS).map((row, r) => (
              <tr key={r} className="border-b border-ink/5 last:border-0">
                {row.map((v, c) => (
                  <td key={c} className="px-3 py-1.5 whitespace-nowrap">
                    {v === null ? <span className="text-ink/50">NULL</span> : String(v)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
