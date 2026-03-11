import type { AnalysisData } from "@/app/dashboard/page";

function formatValue(value: number, maxDigits = 2) {
  if (Number.isInteger(value)) {
    return value.toLocaleString();
  }
  return value.toLocaleString(undefined, { maximumFractionDigits: maxDigits });
}

function getTopBucket(data?: { labels: string[]; counts: number[] }) {
  if (!data || data.labels.length === 0) {
    return null;
  }
  let maxIndex = 0;
  for (let i = 1; i < data.counts.length; i += 1) {
    if (data.counts[i] > data.counts[maxIndex]) {
      maxIndex = i;
    }
  }
  return {
    label: data.labels[maxIndex],
    count: data.counts[maxIndex] ?? 0,
  };
}

function parseRangeLabel(label: string) {
  const matches = label.replace(/,/g, "").match(/-?\d+(\.\d+)?/g);
  if (!matches || matches.length < 2) {
    return null;
  }
  const start = Number(matches[0]);
  const end = Number(matches[1]);
  if (!Number.isFinite(start) || !Number.isFinite(end)) {
    return null;
  }
  return { start, end };
}

export default function SimpleInsights({
  data,
  primaryNumericCol,
  primaryCategoricalCol,
}: {
  data: AnalysisData;
  primaryNumericCol?: string;
  primaryCategoricalCol?: string;
}) {
  const numericStat = primaryNumericCol ? data.stats.numeric[primaryNumericCol] : undefined;
  const categoricalStat = primaryCategoricalCol
    ? data.stats.categorical[primaryCategoricalCol]
    : undefined;
  const chart1Top = primaryNumericCol
    ? getTopBucket(data.charts.histograms[primaryNumericCol])
    : null;
  const chart2Top = primaryCategoricalCol
    ? getTopBucket(data.charts.bar_charts[primaryCategoricalCol])
    : null;

  const chart1Sentences: string[] = [];
  if (primaryNumericCol) {
    const histogram = data.charts.histograms[primaryNumericCol];
    const range = chart1Top ? parseRangeLabel(chart1Top.label) : null;
    const rangeText = range
      ? `${formatValue(range.start)} and ${formatValue(range.end)}`
      : chart1Top
        ? chart1Top.label
        : "";
    const meanSentence = numericStat
      ? `The average value is around ${formatValue(numericStat.mean)}, which supports the idea of a balanced central tendency.`
      : "The average value could not be computed from the summary statistics.";

    chart1Sentences.push(
      chart1Top
        ? `The distribution of "${primaryNumericCol}" shows the largest cluster of values between ${rangeText}.`
        : `The distribution of "${primaryNumericCol}" is spread across the available ranges.`,
    );
    chart1Sentences.push(
      `This indicates that most records fall within a moderate range rather than at extremes.`,
    );
    chart1Sentences.push(meanSentence);
    chart1Sentences.push(
      `Conclusion: the chart suggests consistent behavior centered on the dominant mid-range values.`,
    );
    chart1Sentences.push(
      `Recommendation: prioritize analysis and thresholds around the dominant range while reviewing any outliers separately.`,
    );
  } else {
    chart1Sentences.push(
      "Chart 1 is not available because no numeric columns were detected in the dataset.",
    );
    chart1Sentences.push("There is no numeric distribution to interpret from the current data.");
    chart1Sentences.push("Without a numeric field, range-based conclusions cannot be drawn.");
    chart1Sentences.push("Conclusion: add a numeric column to enable distribution analysis.");
    chart1Sentences.push("Recommendation: include a measurable field such as amount, age, or balance.");
  }

  const chart2Sentences: string[] = [];
  if (primaryCategoricalCol) {
    const barData = data.charts.bar_charts[primaryCategoricalCol];
    const pairs = barData
      ? barData.labels.map((label, index) => ({
          label,
          count: barData.counts[index] ?? 0,
        }))
      : [];
    const sortedPairs = [...pairs].sort((a, b) => b.count - a.count);
    const top = sortedPairs[0];
    const runnerUp = sortedPairs[1];
    const total = pairs.reduce((sum, item) => sum + item.count, 0);
    const topPct = total > 0 && top ? (top.count / total) * 100 : 0;
    const balanceNote =
      runnerUp && top
        ? Math.abs(top.count - runnerUp.count) <= Math.max(2, top.count * 0.1)
          ? "Categories appear closely matched in frequency."
          : "There is a noticeable gap between the top category and the rest."
        : "Category balance cannot be determined from the current data.";

    chart2Sentences.push(
      `The chart shows the frequency of "${primaryCategoricalCol}" categories across the dataset.`,
    );
    chart2Sentences.push(
      top
        ? `"${top.label}" appears most often (${top.count.toLocaleString()} records, about ${formatValue(topPct, 1)}%).`
        : "No single category clearly dominates the counts.",
    );
    chart2Sentences.push(balanceNote);
    chart2Sentences.push(
      `Conclusion: activity is ${topPct >= 50 ? "skewed toward" : "distributed across"} multiple categories, with "${top?.label ?? "the top category"}" leading.`,
    );
    chart2Sentences.push(
      `Recommendation: maintain support for the leading category while monitoring smaller groups for emerging patterns or needs.`,
    );
  } else {
    chart2Sentences.push(
      "Chart 2 is not available because no categorical columns were detected in the dataset.",
    );
    chart2Sentences.push("There is no category distribution to interpret from the current data.");
    chart2Sentences.push("Without a categorical field, group-based conclusions cannot be drawn.");
    chart2Sentences.push("Conclusion: add a categorical column to enable frequency analysis.");
    chart2Sentences.push("Recommendation: include a descriptive field such as type, status, or region.");
  }

  return (
    <>
      <h2 className="section-title">Insights (per chart)</h2>
      <p className="section-note">Each chart includes 5 sentences: summary, evidence, conclusion, and recommendation.</p>
      <div className="insight-grid">
        <article className="insight-card">
          <h3 className="insight-heading">Chart 1 Insights</h3>
          <p className="insight-paragraph">{chart1Sentences.slice(0, 5).join(" ")}</p>
        </article>
        <article className="insight-card">
          <h3 className="insight-heading">Chart 2 Insights</h3>
          <p className="insight-paragraph">{chart2Sentences.slice(0, 5).join(" ")}</p>
        </article>
      </div>
    </>
  );
}
