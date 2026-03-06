"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Bar } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, BarElement, Tooltip, Legend);

const COLORS = [
  "rgba(122, 79, 47, 0.76)",
  "rgba(100, 123, 108, 0.76)",
  "rgba(121, 106, 67, 0.76)",
  "rgba(110, 99, 88, 0.76)",
  "rgba(153, 101, 66, 0.76)",
  "rgba(94, 114, 137, 0.76)",
  "rgba(139, 120, 101, 0.76)",
  "rgba(124, 92, 74, 0.76)",
  "rgba(84, 109, 96, 0.76)",
  "rgba(115, 98, 66, 0.76)",
];

export default function BarChartViz({
  data,
  label,
}: {
  data: { labels: string[]; counts: number[] };
  label: string;
}) {
  const chartData = {
    labels: data.labels,
    datasets: [
      {
        label,
        data: data.counts,
        backgroundColor: COLORS.slice(0, data.labels.length),
        borderColor: COLORS.slice(0, data.labels.length).map((color) => color.replace("0.76", "1")),
        borderWidth: 1,
        borderRadius: 4,
      },
    ],
  };

  return (
    <Bar
      data={chartData}
      options={{
        indexAxis: "y" as const,
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            ticks: { color: "#6f6456", font: { size: 10 } },
            grid: { color: "rgba(92, 77, 61, 0.12)" },
          },
          y: {
            ticks: { color: "#4d4134", font: { size: 10 } },
            grid: { display: false },
          },
        },
      }}
    />
  );
}
