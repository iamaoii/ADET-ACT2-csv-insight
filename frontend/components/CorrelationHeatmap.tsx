"use client";

import { Fragment } from "react";

/**
 * Correlation heatmap rendered as a CSS grid.
 */
export default function CorrelationHeatmap({
  correlation,
}: {
  correlation: { columns: string[]; matrix: (number | null)[][] };
}) {
  const { columns, matrix } = correlation;
  if (!columns.length) {
    return null;
  }

  const cellColor = (value: number | null): string => {
    if (value === null) {
      return "rgba(255, 255, 255, 0.55)";
    }

    const magnitude = Math.abs(value);

    if (value === 1) {
      return "rgba(122, 79, 47, 0.92)";
    }

    if (value > 0) {
      return `rgba(128, 106, 76, ${0.14 + magnitude * 0.65})`;
    }

    return `rgba(120, 91, 77, ${0.14 + magnitude * 0.65})`;
  };

  const textColor = (value: number | null): string => {
    if (value === null) {
      return "#9f9080";
    }
    return Math.abs(value) > 0.4 ? "#fff7ea" : "#3f3327";
  };

  const columnCount = columns.length;
  const cellSize = Math.max(48, Math.min(72, Math.floor(560 / columnCount)));

  return (
    <div className="overflow-x-auto">
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `90px repeat(${columnCount}, ${cellSize}px)`,
          gap: 2,
        }}
      >
        <div />

        {columns.map((column) => (
          <div
            key={column}
            className="text-center text-xs font-semibold px-1 py-1 truncate text-[#6f6456]"
            style={{ fontSize: Math.max(9, 12 - columnCount) }}
            title={column}
          >
            {column}
          </div>
        ))}

        {columns.map((rowColumn, rowIndex) => (
          <Fragment key={rowColumn}>
            <div
              className="text-right text-xs text-[#6f6456] font-semibold pr-2 flex items-center justify-end"
              style={{ fontSize: Math.max(9, 12 - columnCount), height: cellSize }}
              title={rowColumn}
            >
              <span className="truncate max-w-[84px]">{rowColumn}</span>
            </div>

            {columns.map((_, columnIndex) => {
              const value = matrix[rowIndex][columnIndex];

              return (
                <div
                  key={`${rowIndex}-${columnIndex}`}
                  title={`${columns[rowIndex]} and ${columns[columnIndex]}: ${
                    value?.toFixed(3) ?? "-"
                  }`}
                  style={{
                    width: cellSize,
                    height: cellSize,
                    background: cellColor(value),
                    color: textColor(value),
                    fontSize: Math.max(9, 13 - columnCount),
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    borderRadius: 4,
                    fontWeight: 700,
                    cursor: "default",
                    transition: "filter 0.15s",
                  }}
                  className="hover:brightness-110"
                >
                  {value !== null ? value.toFixed(2) : "-"}
                </div>
              );
            })}
          </Fragment>
        ))}
      </div>

      <div className="mt-4 flex items-center gap-3 text-xs text-[#6f6456]">
        <span>Legend:</span>
        {[
          { color: "rgba(122, 79, 47, 0.92)", label: "1.0 self" },
          { color: "rgba(128, 106, 76, 0.74)", label: "positive" },
          { color: "rgba(120, 91, 77, 0.74)", label: "negative" },
        ].map(({ color, label }) => (
          <div key={label} className="flex items-center gap-1">
            <div className="w-4 h-4 rounded" style={{ background: color }} />
            <span>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
