"use client";

/**
 * Box plot rendered as custom SVG.
 * Shows whiskers, quartiles, median, and up to 50 outliers.
 */
export default function BoxPlotChart({
  data,
}: {
  data: { min: number; q1: number; median: number; q3: number; max: number; outliers: number[] };
}) {
  const width = 400;
  const height = 120;
  const padding = { left: 60, right: 20, top: 20, bottom: 10 };
  const drawWidth = width - padding.left - padding.right;
  const midY = height / 2;
  const boxHeight = 40;

  const allValues = [data.min, data.q1, data.median, data.q3, data.max, ...data.outliers];
  const valueMin = Math.min(...allValues);
  const valueMax = Math.max(...allValues);
  const range = valueMax - valueMin || 1;

  const toX = (value: number) => padding.left + ((value - valueMin) / range) * drawWidth;

  const minX = toX(data.min);
  const q1X = toX(data.q1);
  const medianX = toX(data.median);
  const q3X = toX(data.q3);
  const maxX = toX(data.max);

  const format = (value: number) =>
    Math.abs(value) >= 1000
      ? value.toExponential(1)
      : value.toLocaleString(undefined, { maximumFractionDigits: 2 });

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 ${width} ${height}`} className="w-full" style={{ minWidth: 280 }}>
        <line x1={minX} y1={midY} x2={q1X} y2={midY} stroke="#7a4f2f" strokeWidth={2} strokeDasharray="4 2" />
        <line x1={minX} y1={midY - 10} x2={minX} y2={midY + 10} stroke="#7a4f2f" strokeWidth={2} />

        <rect
          x={q1X}
          y={midY - boxHeight / 2}
          width={q3X - q1X}
          height={boxHeight}
          fill="rgba(122, 79, 47, 0.22)"
          stroke="#7a4f2f"
          strokeWidth={2}
          rx={3}
        />

        <line
          x1={medianX}
          y1={midY - boxHeight / 2}
          x2={medianX}
          y2={midY + boxHeight / 2}
          stroke="#4f2f1d"
          strokeWidth={3}
        />

        <line x1={q3X} y1={midY} x2={maxX} y2={midY} stroke="#7a4f2f" strokeWidth={2} strokeDasharray="4 2" />
        <line x1={maxX} y1={midY - 10} x2={maxX} y2={midY + 10} stroke="#7a4f2f" strokeWidth={2} />

        {data.outliers.slice(0, 50).map((outlier, index) => (
          <circle key={index} cx={toX(outlier)} cy={midY} r={3} fill="#8a3a31" fillOpacity={0.7} />
        ))}

        {[data.min, data.q1, data.median, data.q3, data.max].map((value, index) => {
          const x = [minX, q1X, medianX, q3X, maxX][index];
          const label = ["Min", "Q1", "Median", "Q3", "Max"][index];

          return (
            <g key={label}>
              <text x={x} y={height - 2} textAnchor="middle" fontSize={8} fill="#6f6456">
                {label}
              </text>
              <text x={x} y={padding.top - 5} textAnchor="middle" fontSize={8} fill="#5f5345">
                {format(value)}
              </text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}
