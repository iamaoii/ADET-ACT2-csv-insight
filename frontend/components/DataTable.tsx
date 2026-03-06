export default function DataTable({
  preview,
  columnTypes,
}: {
  preview: Record<string, string>[];
  columnTypes: Record<string, "numeric" | "categorical">;
}) {
  if (!preview.length) {
    return <p className="section-note">No data to show.</p>;
  }

  const columns = Object.keys(preview[0]);

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-white/70">
      <table className="w-full text-sm border-collapse">
        <thead>
          <tr>
            <th className="table-header w-12">#</th>
            {columns.map((column) => (
              <th key={column} className="table-header whitespace-nowrap">
                <div className="flex items-center gap-1.5">
                  {column}
                  <span
                    className={
                      columnTypes[column] === "numeric"
                        ? "badge-numeric text-[10px] px-1.5 py-0"
                        : "badge-categorical text-[10px] px-1.5 py-0"
                    }
                  >
                    {columnTypes[column] === "numeric" ? "num" : "cat"}
                  </span>
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {preview.map((row, index) => (
            <tr key={index} className="hover:bg-[#f8f2e8] transition-colors">
              <td className="table-cell text-center text-[#7d6f5f]">{index + 1}</td>
              {columns.map((column) => (
                <td key={column} className="table-cell whitespace-nowrap font-mono text-xs">
                  {row[column] === "" ? <span className="italic text-[#998c7d]">null</span> : row[column]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
