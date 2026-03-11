"use client";

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
} from "chart.js";
import { Line } from "react-chartjs-2";

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend);

export default function LineChartViz({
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
        borderColor: "rgba(90, 54, 31, 1)",
        backgroundColor: "rgba(122, 79, 47, 0.18)",
        pointRadius: 2,
        pointHoverRadius: 4,
        tension: 0.25,
        fill: true,
      },
    ],
  };

  return (
    <Line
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
