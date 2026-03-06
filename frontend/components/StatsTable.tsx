type NumericStat = {
  count: number;
  missing: number;
  mean: number;
  median: number;
  std: number;
  min: number;
  max: number;
  q1: number;
  q3: number;
  skewness: number | null;
};

type CategoricalStat = {
  count: number;
  missing: number;
  unique: number;
  top_value: string;
  top_freq: number;
  top_10: Record<string, number>;
};

function formatValue(value: number | null | undefined) {
  if (value == null) {
    return "-";
  }
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: 4 });
}

export default function StatsTable({
  stats,
  type,
}: {
  stats: Record<string, NumericStat> | Record<string, CategoricalStat>;
  type: "numeric" | "categorical";
}) {
  const columns = Object.keys(stats);
  if (!columns.length) {
    return <p className="section-note">No columns found.</p>;
  }

  if (type === "numeric") {
    const numericStats = stats as Record<string, NumericStat>;
    const headers = [
      "Column",
      "Count",
      "Missing",
      "Mean",
      "Median",
      "Std dev",
      "Min",
      "Max",
      "Q1",
      "Q3",
      "Skewness",
    ];

    return (
      <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-white/70">
        <table className="w-full text-sm">
          <thead>
            <tr>
              {headers.map((header) => (
                <th key={header} className="table-header whitespace-nowrap">
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {columns.map((column) => {
              const item = numericStats[column];

              return (
                <tr key={column} className="hover:bg-[#f8f2e8] transition-colors">
                  <td className="table-cell font-semibold text-[#5c4d3d] whitespace-nowrap">{column}</td>
                  <td className="table-cell">{formatValue(item.count)}</td>
                  <td className="table-cell">{formatValue(item.missing)}</td>
                  <td className="table-cell">{formatValue(item.mean)}</td>
                  <td className="table-cell">{formatValue(item.median)}</td>
                  <td className="table-cell">{formatValue(item.std)}</td>
                  <td className="table-cell">{formatValue(item.min)}</td>
                  <td className="table-cell">{formatValue(item.max)}</td>
                  <td className="table-cell">{formatValue(item.q1)}</td>
                  <td className="table-cell">{formatValue(item.q3)}</td>
                  <td className="table-cell">{formatValue(item.skewness)}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  const categoricalStats = stats as Record<string, CategoricalStat>;
  const headers = ["Column", "Count", "Missing", "Unique", "Top value", "Top freq"];

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--line)] bg-white/70">
      <table className="w-full text-sm">
        <thead>
          <tr>
            {headers.map((header) => (
              <th key={header} className="table-header whitespace-nowrap">
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {columns.map((column) => {
            const item = categoricalStats[column];

            return (
              <tr key={column} className="hover:bg-[#f8f2e8] transition-colors">
                <td className="table-cell font-semibold text-[#5c4d3d] whitespace-nowrap">{column}</td>
                <td className="table-cell">{formatValue(item.count)}</td>
                <td className="table-cell">{formatValue(item.missing)}</td>
                <td className="table-cell">{formatValue(item.unique)}</td>
                <td className="table-cell font-medium max-w-[170px] truncate">{item.top_value}</td>
                <td className="table-cell">{formatValue(item.top_freq)}</td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
