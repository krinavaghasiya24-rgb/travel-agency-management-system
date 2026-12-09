function cell(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "object") return JSON.stringify(value);
  return String(value);
}

export function Table<T extends object>({ rows }: { rows: T[] }) {
  if (rows.length === 0) return <p className="muted">No rows.</p>;
  const columns = Object.keys(rows[0]);
  return (
    <div className="scroll">
      <table>
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c}>{c.replace(/_/g, " ")}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => {
            const record = row as Record<string, unknown>;
            return (
              <tr key={i}>
                {columns.map((c) => (
                  <td key={c}>{cell(record[c])}</td>
                ))}
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}