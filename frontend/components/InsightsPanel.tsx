import type { AnalysisData } from "@/app/dashboard/page";

function formatValue(value: number, maxDigits = 2) {
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: maxDigits });
}

function strongestCorrelations(
  correlation: AnalysisData["charts"]["correlation"],
  limit = 3,
) {
  if (!correlation) {
    return [];
  }

  const { columns, matrix } = correlation;
  const pairs: { pair: string; value: number }[] = [];

  for (let row = 0; row < columns.length; row += 1) {
    for (let col = row + 1; col < columns.length; col += 1) {
      const value = matrix[row][col];
      if (value === null) {
        continue;
      }
      pairs.push({
        pair: `${columns[row]} vs ${columns[col]}`,
        value,
      });
    }
  }

  return pairs.sort((a, b) => Math.abs(b.value) - Math.abs(a.value)).slice(0, limit);
}

function renderRichText(text: string) {
  const parts = text.split(/(\*\*.*?\*\*)/g).filter(Boolean);

  return parts.map((part, index) => {
    if (part.startsWith("**") && part.endsWith("**")) {
      return <strong key={`${part}-${index}`}>{part.slice(2, -2)}</strong>;
    }
    return <span key={`${part}-${index}`}>{part}</span>;
  });
}

export default function InsightsPanel({ data }: { data: AnalysisData }) {
  const totalCells = data.rows * data.columns;
  const missingPct = totalCells > 0 ? (data.missing_total / totalCells) * 100 : 0;

  const numericEntries = Object.entries(data.stats.numeric);
  const categoricalEntries = Object.entries(data.stats.categorical);

  const topStdColumns = [...numericEntries]
    .filter(([, stat]) => Number.isFinite(stat.std))
    .sort((a, b) => b[1].std - a[1].std)
    .slice(0, 3);

  const topRanges = [...numericEntries]
    .map(([column, stat]) => ({
      column,
      range: stat.max - stat.min,
      min: stat.min,
      max: stat.max,
    }))
    .filter((item) => Number.isFinite(item.range))
    .sort((a, b) => b.range - a.range)
    .slice(0, 3);
  const skewedColumns = [...numericEntries]
    .filter(([, stat]) => stat.skewness !== null)
    .sort((a, b) => Math.abs((b[1].skewness ?? 0)) - Math.abs((a[1].skewness ?? 0)))
    .slice(0, 2);

  const dominantCategories = [...categoricalEntries]
    .filter(([, stat]) => stat.count > 0 && stat.top_freq > 0)
    .map(([column, stat]) => ({
      column,
      topValue: stat.top_value,
      dominancePct: (stat.top_freq / stat.count) * 100,
      unique: stat.unique,
    }))
    .sort((a, b) => b.dominancePct - a.dominancePct)
    .slice(0, 3);

  const mostMissingColumns = data.column_names
    .map((column) => {
      const numericMissing = data.stats.numeric[column]?.missing;
      const categoricalMissing = data.stats.categorical[column]?.missing;
      const missing = numericMissing ?? categoricalMissing ?? 0;

      return {
        column,
        missing,
        missingPct: data.rows > 0 ? (missing / data.rows) * 100 : 0,
      };
    })
    .filter((item) => item.missing > 0)
    .sort((a, b) => b.missing - a.missing)
    .slice(0, 3);

  const correlationHighlights = strongestCorrelations(data.charts.correlation, 3);
  const fallbackInsights = data.insights.slice(0, 4);

  const quickInsights: string[] = [];

  if (topRanges[0]) {
    quickInsights.push(
      `Histogram view: ${topRanges[0].column} has the widest spread (${formatValue(topRanges[0].min)} to ${formatValue(topRanges[0].max)}), so this variable likely drives major differences across records.`,
    );
  }

  if (skewedColumns[0] && skewedColumns[0][1].skewness !== null) {
    const skewness = skewedColumns[0][1].skewness ?? 0;
    quickInsights.push(
      `Distribution shape: ${skewedColumns[0][0]} is ${skewness > 0 ? "right" : "left"}-skewed (skewness ${formatValue(skewness, 2)}), which suggests the average is being pulled by extreme values.`,
    );
  }

  if (dominantCategories[0]) {
    quickInsights.push(
      `Category bars: ${dominantCategories[0].column} is dominated by '${dominantCategories[0].topValue}' (${formatValue(dominantCategories[0].dominancePct, 1)}%), indicating a strong concentration in one group.`,
    );
  }

  if (correlationHighlights[0]) {
    quickInsights.push(
      `Relationship plot: ${correlationHighlights[0].pair} has the strongest link (r = ${formatValue(correlationHighlights[0].value, 3)}), so these fields tend to move together.`,
    );
  }

  if (mostMissingColumns[0]) {
    quickInsights.push(
      `Data quality: ${mostMissingColumns[0].column} has the most missing values (${mostMissingColumns[0].missing.toLocaleString()}), so treat it carefully in calculations or modeling.`,
    );
  }

  const qualityNarrative =
    mostMissingColumns.length > 0
      ? `The data quality check found missing values concentrated in ${mostMissingColumns
          .map(
            (item) =>
              `${item.column} (${item.missing.toLocaleString()} missing, ${formatValue(item.missingPct, 1)}%)`,
          )
          .join(", ")}. This suggests that cleaning or imputation should focus on these fields first so later analysis is more reliable.`
      : "The data quality check did not detect missing values, which means the dataset is structurally complete and ready for deeper analysis without immediate imputation work.";

  const numericNarrative =
    numericEntries.length > 0
      ? `Numeric behavior shows the highest variability in ${topStdColumns
          .map(([column, stat]) => `${column} (std dev ${formatValue(stat.std)})`)
          .join(", ")}. The widest value spread appears in ${topRanges
          .map((item) => `${item.column} (from ${formatValue(item.min)} to ${formatValue(item.max)})`)
          .join(", ")}, which may indicate outliers, broad customer segments, or mixed operating conditions.`
      : "There are no numeric fields available, so distribution analysis, outlier checks, and trend-based modeling are limited.";

  const categoricalNarrative =
    dominantCategories.length > 0
      ? `Categorical patterns indicate concentration in ${dominantCategories
          .map(
            (item) =>
              `${item.column}, where '${item.topValue}' represents ${formatValue(item.dominancePct, 1)}% of records`,
          )
          .join("; ")}. This can signal strong business regularity, but it can also indicate imbalance that may bias downstream decisions.`
      : "No categorical concentration patterns were found because the dataset has no categorical fields with usable frequency structure.";

  const relationshipNarrative =
    correlationHighlights.length > 0
      ? `Relationship analysis shows the strongest pairwise links in ${correlationHighlights
          .map((item) => `${item.pair} (r = ${formatValue(item.value, 3)})`)
          .join(", ")}. These links can be useful for feature selection, but strongly correlated variables should be reviewed for redundancy before modeling.`
      : "Correlation analysis is limited because there are not enough numeric columns with valid paired values.";

  return (
    <div className="report-stack">
      <section className="report-section">
        <h3 className="report-title">Quick insights (chart-based)</h3>
        <p className="section-note">Short interpretation of what the visual analysis is showing.</p>
        <div className="quick-grid">
          {quickInsights.map((item, index) => (
            <article key={`${item}-${index}`} className="quick-card">
              <p className="report-text">{item}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="report-section">
        <h3 className="report-title">Detailed insight report</h3>
        <p className="section-note">
          Expanded explanation for deeper review. Open the sections you need.
        </p>

        <details className="deep-block" open>
          <summary>Executive summary</summary>
          <p className="report-text">
            This dataset contains <strong>{data.rows.toLocaleString()}</strong> rows and{" "}
            <strong>{data.columns.toLocaleString()}</strong> columns. The structure includes{" "}
            <strong>{numericEntries.length}</strong> numeric field(s) and{" "}
            <strong>{categoricalEntries.length}</strong> categorical field(s), with{" "}
            <strong>{data.missing_total.toLocaleString()}</strong> missing value(s) overall (
            <strong>{formatValue(missingPct, 1)}%</strong> of all cells).
          </p>
        </details>

        <details className="deep-block">
          <summary>Data quality assessment</summary>
          <p className="report-text">{qualityNarrative}</p>
        </details>

        <details className="deep-block">
          <summary>Numeric analysis highlights</summary>
          <p className="report-text">{numericNarrative}</p>
        </details>

        <details className="deep-block">
          <summary>Categorical analysis highlights</summary>
          <p className="report-text">{categoricalNarrative}</p>
        </details>

        <details className="deep-block">
          <summary>Relationship findings</summary>
          <p className="report-text">{relationshipNarrative}</p>
        </details>
      </section>

      <section className="report-section">
        <h3 className="report-title">Recommended next steps</h3>
        <ul className="report-list">
          <li className="insight-item">Review columns with the highest missing rates before modeling.</li>
          <li className="insight-item">Investigate high-variability numeric fields for outliers or segmentation.</li>
          <li className="insight-item">Validate dominant categories for potential class imbalance.</li>
          <li className="insight-item">Use strong correlations to guide feature selection and hypothesis testing.</li>
        </ul>
      </section>

      {fallbackInsights.length > 0 && (
        <section className="report-section">
          <h3 className="report-title">Additional generated observations</h3>
          <ul className="report-list">
            {fallbackInsights.map((insight, index) => (
              <li key={`${insight}-${index}`} className="insight-item">
                {renderRichText(insight)}
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
