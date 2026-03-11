"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OverviewCards from "@/components/OverviewCards";
import DataTable from "@/components/DataTable";
import StatsTable from "@/components/StatsTable";
import LineChartViz from "@/components/LineChartViz";
import BarChartViz from "@/components/BarChartViz";
import SimpleInsights from "@/components/SimpleInsights";

export type AnalysisData = {
  filename: string;
  rows: number;
  columns: number;
  missing_total: number;
  column_names: string[];
  column_types: Record<string, "numeric" | "categorical">;
  preview: Record<string, string>[];
  stats: {
    numeric: Record<
      string,
      {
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
      }
    >;
    categorical: Record<
      string,
      {
        count: number;
        missing: number;
        unique: number;
        top_value: string;
        top_freq: number;
        top_10: Record<string, number>;
      }
    >;
  };
  charts: {
    histograms: Record<string, { labels: string[]; counts: number[] }>;
    boxplots: Record<
      string,
      { min: number; q1: number; median: number; q3: number; max: number; outliers: number[] }
    >;
    bar_charts: Record<string, { labels: string[]; counts: number[] }>;
    scatter: { x: number; y: number }[];
    scatter_cols: string[];
    correlation: { columns: string[]; matrix: (number | null)[][] } | null;
  };
  insights: string[];
};

function readStoredAnalysis(): AnalysisData | null {
  if (typeof window === "undefined") {
    return null;
  }

  const raw = sessionStorage.getItem("csvInsightData");
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as AnalysisData;
  } catch {
    return null;
  }
}

export default function DashboardPage() {
  const router = useRouter();
  const [data] = useState<AnalysisData | null>(readStoredAnalysis);

  useEffect(() => {
    if (!data) {
      router.replace("/");
    }
  }, [data, router]);

  if (!data) {
    return (
      <div className="page-shell">
        <div className="glass-card loading-card">
          <div className="loading-spinner" />
          <p>Loading analysis...</p>
        </div>
      </div>
    );
  }

  const numericCols = Object.keys(data.stats.numeric);
  const categoricalCols = Object.keys(data.stats.categorical);
  const primaryNumericCol =
    numericCols.find((column) => !/(^id$|_id$|id$|identifier|code|number)/i.test(column)) ??
    numericCols[0];
  const primaryCategoricalCol = categoricalCols[0];
  const summaryType = numericCols.length > 0 ? "numeric" : "categorical";
  const summaryStats = numericCols.length > 0 ? data.stats.numeric : data.stats.categorical;
  const numericChartData = primaryNumericCol ? data.charts.histograms[primaryNumericCol] : undefined;
  const categoricalChartData = primaryCategoricalCol
    ? data.charts.bar_charts[primaryCategoricalCol]
    : undefined;

  return (
    <div className="dashboard-shell">
      <div className="dashboard-inner">
        <header className="dashboard-header">
          <div>
            <h1 className="dashboard-title">CSV Insight Report</h1>
            <p className="meta-file">Source file: {data.filename}</p>
          </div>
          <button onClick={() => router.push("/")} className="btn-primary">
            Upload another file
          </button>
        </header>

        <section className="stack-lg">
          <OverviewCards data={data} />

          <article className="glass-card section-card">
            <h2 className="section-title">Data preview</h2>
            <p className="section-note">Showing the first 20 rows.</p>
            <DataTable preview={data.preview} columnTypes={data.column_types} />
          </article>

          <article className="glass-card section-card">
            <h2 className="section-title">Summary table</h2>
            <p className="section-note">
              {summaryType === "numeric"
                ? "Numeric column statistics."
                : "Categorical column statistics."}
            </p>
            <StatsTable stats={summaryStats} type={summaryType} />
          </article>

          <article>
            <h2 className="section-title">Charts</h2>
            <p className="section-note">Showing a line chart for numeric data and a bar chart for categories.</p>
            <div className="chart-grid">
              {primaryNumericCol && numericChartData && numericChartData.labels.length > 0 && (
                <div className="glass-card chart-card">
                  <div className="chart-header">
                    <h3 className="chart-heading">
                      Chart 1: Distribution of &quot;{primaryNumericCol}&quot; (numerical column)
                    </h3>
                    <p className="chart-desc">
                      This chart shows how values are spread across the dataset to highlight common ranges
                      and outliers.
                    </p>
                  </div>
                  <LineChartViz
                    data={numericChartData}
                    label={primaryNumericCol}
                  />
                </div>
              )}
              {primaryCategoricalCol &&
                categoricalChartData &&
                categoricalChartData.labels.length > 0 && (
                <div className="glass-card chart-card">
                  <div className="chart-header">
                    <h3 className="chart-heading">
                      Chart 2: Frequency of &quot;{primaryCategoricalCol}&quot; (categorical column)
                    </h3>
                    <p className="chart-desc">
                      This chart shows which categories appear most often in the dataset.
                    </p>
                  </div>
                  <BarChartViz
                    data={categoricalChartData}
                    label={primaryCategoricalCol}
                  />
                </div>
              )}
            </div>
            {(!numericChartData || numericChartData.labels.length === 0) &&
              (!categoricalChartData || categoricalChartData.labels.length === 0) && (
              <p className="section-note">No chartable columns found.</p>
            )}
          </article>

          <article className="glass-card section-card">
            <SimpleInsights
              data={data}
              primaryNumericCol={primaryNumericCol}
              primaryCategoricalCol={primaryCategoricalCol}
            />
          </article>
        </section>
      </div>
    </div>
  );
}
