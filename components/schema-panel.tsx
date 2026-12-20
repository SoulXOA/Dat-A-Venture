import { soulmartSchema } from "@/lib/content";

// Lists the tables (and their columns) a SQL question can use.
export function SchemaPanel({ tables }: { tables: string[] }) {
  return (
    <div className="rounded-xl bg-white p-4 ring-1 ring-ink/10">
      <h3 className="font-semibold">Tables you can use</h3>
      <ul className="mt-2 space-y-3 text-sm">
        {tables.map((name) => {
          const table = soulmartSchema[name];
          if (!table) return null;
          return (
            <li key={name}>
              <code className="font-semibold">{name}</code> <span className="text-ink/70">· {table.description}</span>
              <div className="mt-1 flex flex-wrap gap-1.5">
                {Object.entries(table.columns).map(([column, kind]) => (
                  <span key={column} className="rounded bg-mist px-1.5 py-0.5 font-mono text-xs" title={kind}>
                    {column}
                  </span>
                ))}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
