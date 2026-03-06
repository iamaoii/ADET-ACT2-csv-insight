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

export default function HistogramChart({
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
        backgroundColor: "rgba(122, 79, 47, 0.72)",
        borderColor: "rgba(90, 54, 31, 1)",
        borderWidth: 1,
        borderRadius: 3,
      },
    ],
  };

  return (
    <Bar
      data={chartData}
      options={{
        responsive: true,
        maintainAspectRatio: true,
        plugins: { legend: { display: false } },
        scales: {
          x: {
            ticks: { color: "#6f6456", font: { size: 9 }, maxRotation: 45 },
            grid: { color: "rgba(92, 77, 61, 0.12)" },
          },
          y: {
            ticks: { color: "#6f6456", font: { size: 10 } },
            grid: { color: "rgba(92, 77, 61, 0.12)" },
          },
        },
      }}
    />
  );
}
