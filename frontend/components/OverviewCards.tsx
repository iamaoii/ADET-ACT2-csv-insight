import { AnalysisData } from "@/app/dashboard/page";

export default function OverviewCards({ data }: { data: AnalysisData }) {
  const numericCount = Object.keys(data.stats.numeric).length;
  const categoricalCount = Object.keys(data.stats.categorical).length;
  const missingPct =
    data.rows > 0 ? ((data.missing_total / (data.rows * data.columns)) * 100).toFixed(1) : "0";

  const cards = [
    { label: "Total rows", value: data.rows.toLocaleString() },
    { label: "Total columns", value: data.columns.toLocaleString() },
    { label: "Numeric columns", value: numericCount.toString() },
    { label: "Categorical columns", value: categoricalCount.toString() },
    {
      label: "Missing values",
      value: `${data.missing_total.toLocaleString()} (${missingPct}%)`,
    },
  ];

  return (
    <div className="overview-grid">
      {cards.map(({ label, value }) => (
        <div key={label} className="metric-card">
          <span className="metric-label">{label}</span>
          <span className="metric-value">{value}</span>
        </div>
      ))}
    </div>
  );
}
