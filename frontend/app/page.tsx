"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";

const FEATURE_ITEMS = [
  {
    title: "Summary statistics",
    detail: "Quickly review row counts, missing values, and key distributions.",
  },
  {
    title: "Automatic charts",
    detail: "Generate histograms, box plots, and frequency charts without setup.",
  },
  {
    title: "Correlation review",
    detail: "Inspect numeric relationships with scatter and heatmap views.",
  },
  {
    title: "Plain insights",
    detail: "Receive readable observations to speed up your first pass analysis.",
  },
];

export default function HomePage() {
  const apiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://127.0.0.1:8000";
  const router = useRouter();
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFile = useCallback(
    async (file: File) => {
      setError(null);

      if (!file.name.toLowerCase().endsWith(".csv")) {
        setError("Please upload a CSV file.");
        return;
      }

      if (file.size > 20 * 1024 * 1024) {
        setError("File is too large. Maximum size is 20 MB.");
        return;
      }

      setIsUploading(true);

      try {
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch(`${apiBaseUrl}/api/analyze`, {
          method: "POST",
          body: formData,
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.detail || "Analysis failed.");
        }

        const data = await res.json();
        sessionStorage.setItem("csvInsightData", JSON.stringify(data));
        router.push("/dashboard");
      } catch (e: unknown) {
        const message =
          e instanceof Error ? e.message : "Could not connect to the backend.";
        setError(message.includes("Failed to fetch")
          ? "Could not reach backend API. Make sure the backend is running and API URL/port is correct."
          : message);
        setIsUploading(false);
      }
    },
    [apiBaseUrl, router],
  );

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  const onDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFile(file);
    }
  };

  return (
    <main className="page-shell">
      <section className="page-hero">
        <p className="brand-mark">CSV Insight</p>
        <h1 className="hero-title">A classic workspace for reviewing CSV datasets</h1>
        <p className="hero-subtitle">
          Upload one CSV file and receive a complete first-pass analysis with
          tables, charts, and clear observations.
        </p>

        <div
          onDragOver={(e) => {
            e.preventDefault();
            setIsDragging(true);
          }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={onDrop}
          className={`upload-zone ${isDragging ? "dragging" : ""} ${isUploading ? "disabled" : ""}`}
          onClick={() => document.getElementById("csv-file-input")?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              document.getElementById("csv-file-input")?.click();
            }
          }}
        >
          <input
            id="csv-file-input"
            type="file"
            accept=".csv"
            className="hidden"
            onChange={onInputChange}
          />

          {isUploading ? (
            <div className="upload-state">
              <div className="loading-spinner" />
              <p className="upload-title">Analyzing your data...</p>
            </div>
          ) : (
            <div className="upload-state">
              <div className="file-icon">CSV</div>
              <p className="upload-title">
                {isDragging ? "Drop your file here" : "Drag and drop your CSV file"}
              </p>
              <p className="upload-subtitle">
                or <span className="link-cta">click to browse</span>
              </p>
              <p className="upload-note">CSV files only. Maximum file size: 20 MB.</p>
            </div>
          )}
        </div>

        {error && <div className="error-banner">Error: {error}</div>}

        <div className="feature-grid">
          {FEATURE_ITEMS.map(({ title, detail }) => (
            <article key={title} className="glass-card feature-card">
              <h2>{title}</h2>
              <p>{detail}</p>
            </article>
          ))}
        </div>
      </section>
    </main>
  );
}
