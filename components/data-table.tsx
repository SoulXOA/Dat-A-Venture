import type { DataTableContent } from "@/lib/types";

// A small, scrollable table for the mission's sample data.
export function DataTable({ data }: { data: DataTableContent }) {
  return (
    <div className="overflow-x-auto rounded-xl bg-white ring-1 ring-ink/10" tabIndex={0} role="region" aria-label={data.caption}>
      <table className="w-full min-w-max text-left text-sm">
        <caption className="px-4 pt-3 text-left text-sm font-semibold text-ink/70">{data.caption}</caption>
        <thead>
          <tr className="border-b border-ink/10">
            {data.columns.map((column) => (
              <th key={column} scope="col" className="px-4 py-2 font-mono font-semibold">
                {column}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.rows.map((row, r) => (
            <tr key={r} className="border-b border-ink/5 last:border-0">
              {row.map((cell, c) => (
                <td key={c} className="px-4 py-2 whitespace-nowrap">
                  {cell === "" ? <span className="sr-only">empty</span> : cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
