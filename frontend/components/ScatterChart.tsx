"use client";

import {
  Chart as ChartJS,
  LinearScale,
  PointElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Scatter } from "react-chartjs-2";

ChartJS.register(LinearScale, PointElement, Tooltip, Legend);

export default function ScatterChart({
  data,
  xLabel,
  yLabel,
}: {
  data: { x: number; y: number }[];
  xLabel: string;
  yLabel: string;
}) {
  const chartData = {
    datasets: [
      {
        label: `${xLabel} vs ${yLabel}`,
        data,
        backgroundColor: "rgba(122, 79, 47, 0.55)",
        borderColor: "rgba(90, 54, 31, 0.95)",
        borderWidth: 1,
        pointRadius: 3,
        pointHoverRadius: 5,
      },
    ],
  };

  return (
    <Scatter
      data={chartData}
      options={{
        responsive: true,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (ctx) => {
                const x = typeof ctx.parsed.x === "number" ? ctx.parsed.x : null;
                const y = typeof ctx.parsed.y === "number" ? ctx.parsed.y : null;
                if (x === null || y === null) {
                  return "Value unavailable";
                }
                return `(${x.toFixed(2)}, ${y.toFixed(2)})`;
              },
            },
          },
        },
        scales: {
          x: {
            title: { display: true, text: xLabel, color: "#605344", font: { size: 11 } },
            ticks: { color: "#7b6d5b", font: { size: 10 } },
            grid: { color: "rgba(92, 77, 61, 0.12)" },
          },
          y: {
            title: { display: true, text: yLabel, color: "#605344", font: { size: 11 } },
            ticks: { color: "#7b6d5b", font: { size: 10 } },
            grid: { color: "rgba(92, 77, 61, 0.12)" },
          },
        },
      }}
    />
  );
}
