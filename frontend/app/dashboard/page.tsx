"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import OverviewCards from "@/components/OverviewCards";
import DataTable from "@/components/DataTable";
import StatsTable from "@/components/StatsTable";
import HistogramChart from "@/components/HistogramChart";
import BarChartViz from "@/components/BarChartViz";
import ScatterChart from "@/components/ScatterChart";
import InsightsPanel from "@/components/InsightsPanel";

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

const TABS = ["Overview", "Preview", "Statistics", "Charts", "Insights"] as const;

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
  const [activeTab, setActiveTab] = useState<(typeof TABS)[number]>("Overview");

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
  const simpleNumericCols = numericCols.slice(0, 3);
  const simpleCategoricalCols = categoricalCols.slice(0, 3);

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

        <nav className="tab-strip" aria-label="Dashboard sections">
          {TABS.map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`tab-btn ${activeTab === tab ? "active" : ""}`}
            >
              {tab}
            </button>
          ))}
        </nav>

        {activeTab === "Overview" && (
          <section className="stack-lg">
            <OverviewCards data={data} />
            <article className="glass-card section-card">
              <h2 className="section-title">Column types</h2>
              <div className="column-chip-list">
                {data.column_names.map((column) => (
                  <span
                    key={column}
                    className={
                      data.column_types[column] === "numeric"
                        ? "badge-numeric"
                        : "badge-categorical"
                    }
                  >
                    {column}
                  </span>
                ))}
              </div>
            </article>
          </section>
        )}

        {activeTab === "Preview" && (
          <article className="glass-card section-card">
            <h2 className="section-title">Data preview</h2>
            <p className="section-note">Showing the first 20 rows.</p>
            <DataTable preview={data.preview} columnTypes={data.column_types} />
          </article>
        )}

        {activeTab === "Statistics" && (
          <section className="stack-lg">
            {numericCols.length > 0 && (
              <article className="glass-card section-card">
                <h2 className="section-title">Numeric columns</h2>
                <StatsTable stats={data.stats.numeric} type="numeric" />
              </article>
            )}

            {categoricalCols.length > 0 && (
              <article className="glass-card section-card">
                <h2 className="section-title">Categorical columns</h2>
                <StatsTable stats={data.stats.categorical} type="categorical" />
              </article>
            )}
          </section>
        )}

        {activeTab === "Charts" && (
          <section className="stack-xl">
            {simpleNumericCols.length > 0 && (
              <article>
                <h2 className="section-title">Numeric distributions</h2>
                <p className="section-note">
                  Quick view of how values are spread. Showing up to 3 numeric columns for clarity.
                </p>
                <div className="chart-grid">
                  {simpleNumericCols.map((column) => (
                    <div key={column} className="glass-card chart-card">
                      <p className="chart-title">{column}</p>
                      <HistogramChart data={data.charts.histograms[column]} label={column} />
                    </div>
                  ))}
                </div>
                {numericCols.length > simpleNumericCols.length && (
                  <p className="section-note">
                    {numericCols.length - simpleNumericCols.length} more numeric column(s) are available in
                    the Statistics tab.
                  </p>
                )}
              </article>
            )}

            {simpleCategoricalCols.length > 0 && (
              <article>
                <h2 className="section-title">Top categories</h2>
                <p className="section-note">
                  Most frequent labels by column. Showing up to 3 categorical columns.
                </p>
                <div className="chart-grid">
                  {simpleCategoricalCols.map((column) => (
                    <div key={column} className="glass-card chart-card">
                      <p className="chart-title">{column}</p>
                      <BarChartViz data={data.charts.bar_charts[column]} label={column} />
                    </div>
                  ))}
                </div>
                {categoricalCols.length > simpleCategoricalCols.length && (
                  <p className="section-note">
                    {categoricalCols.length - simpleCategoricalCols.length} more categorical column(s) are
                    available in the Statistics tab.
                  </p>
                )}
              </article>
            )}

            {data.charts.scatter.length > 0 && (
              <article>
                <h2 className="section-title">Relationship snapshot</h2>
                <p className="section-note">
                  A simple plot of the first two numeric columns to reveal broad trends.
                </p>
                <div className="glass-card chart-card">
                  <p className="chart-title">
                    {data.charts.scatter_cols[0]} vs {data.charts.scatter_cols[1]}
                  </p>
                  <ScatterChart
                    data={data.charts.scatter}
                    xLabel={data.charts.scatter_cols[0]}
                    yLabel={data.charts.scatter_cols[1]}
                  />
                </div>
              </article>
            )}
          </section>
        )}

        {activeTab === "Insights" && (
          <article className="glass-card section-card">
            <h2 className="section-title">Detailed insight report</h2>
            <InsightsPanel data={data} />
          </article>
        )}
      </div>
    </div>
  );
}
