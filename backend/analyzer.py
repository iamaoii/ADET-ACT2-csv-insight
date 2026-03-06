"""
CSV Insight - Core data analysis module.
Handles CSV parsing, statistics, chart data, and insight generation.
"""

import io
import math
from typing import Any

import numpy as np
import pandas as pd


# ---------------------------------------------------------------------------
# Helpers
# ---------------------------------------------------------------------------

def _safe(value: Any) -> Any:
    """Convert numpy values and NaNs to JSON-serializable Python types."""
    if value is None:
        return None

    if isinstance(value, (np.bool_, bool)):
        return bool(value)

    if isinstance(value, (np.floating, float)):
        if math.isnan(float(value)):
            return None
        return float(value)

    if isinstance(value, (np.integer, int)):
        return int(value)

    return value


def _detect_types(df: pd.DataFrame) -> dict[str, str]:
    """Return a dict mapping each column to numeric or categorical."""
    types: dict[str, str] = {}
    for column in df.columns:
        if pd.api.types.is_numeric_dtype(df[column]):
            types[column] = "numeric"
        else:
            types[column] = "categorical"
    return types


# ---------------------------------------------------------------------------
# Summary statistics
# ---------------------------------------------------------------------------

def _numeric_stats(df: pd.DataFrame, column: str) -> dict[str, Any]:
    series = df[column].dropna()
    skewness = None
    if len(series) >= 3 and series.nunique() > 1:
        skewness = float(series.skew())

    return {
        "count": _safe(len(series)),
        "missing": _safe(int(df[column].isna().sum())),
        "mean": _safe(series.mean()),
        "median": _safe(series.median()),
        "std": _safe(series.std()),
        "min": _safe(series.min()),
        "max": _safe(series.max()),
        "q1": _safe(series.quantile(0.25)),
        "q3": _safe(series.quantile(0.75)),
        "skewness": _safe(skewness),
    }


def _categorical_stats(df: pd.DataFrame, column: str) -> dict[str, Any]:
    series = df[column].dropna().astype(str)
    value_counts = series.value_counts()

    return {
        "count": _safe(len(series)),
        "missing": _safe(int(df[column].isna().sum())),
        "unique": _safe(int(series.nunique())),
        "top_value": str(value_counts.index[0]) if len(value_counts) else None,
        "top_freq": _safe(int(value_counts.iloc[0])) if len(value_counts) else None,
        "top_10": {str(key): _safe(int(val)) for key, val in value_counts.head(10).items()},
    }


# ---------------------------------------------------------------------------
# Chart data
# ---------------------------------------------------------------------------

def _histogram_data(df: pd.DataFrame, column: str, bins: int = 20) -> dict[str, Any]:
    series = df[column].dropna()
    if series.empty:
        return {"labels": [], "counts": []}

    counts, edges = np.histogram(series, bins=bins)
    labels = [f"{edges[i]:.2f}-{edges[i + 1]:.2f}" for i in range(len(edges) - 1)]
    return {
        "labels": labels,
        "counts": [int(count) for count in counts],
    }


def _boxplot_data(df: pd.DataFrame, column: str) -> dict[str, Any]:
    series = df[column].dropna()
    if series.empty:
        return {
            "min": 0.0,
            "q1": 0.0,
            "median": 0.0,
            "q3": 0.0,
            "max": 0.0,
            "outliers": [],
        }

    q1 = float(series.quantile(0.25))
    median = float(series.median())
    q3 = float(series.quantile(0.75))
    iqr = q3 - q1

    lower_limit = q1 - 1.5 * iqr
    upper_limit = q3 + 1.5 * iqr

    lower_candidates = series[series >= lower_limit]
    upper_candidates = series[series <= upper_limit]

    lower_fence = float(lower_candidates.min()) if not lower_candidates.empty else float(series.min())
    upper_fence = float(upper_candidates.max()) if not upper_candidates.empty else float(series.max())

    outliers = series[(series < lower_fence) | (series > upper_fence)].tolist()

    return {
        "min": lower_fence,
        "q1": q1,
        "median": median,
        "q3": q3,
        "max": upper_fence,
        "outliers": [float(value) for value in outliers[:100]],
    }


def _bar_chart_data(stats: dict[str, Any]) -> dict[str, list[Any]]:
    """Reuse top_10 from categorical stats."""
    return {
        "labels": list(stats["top_10"].keys()),
        "counts": list(stats["top_10"].values()),
    }


def _scatter_data(
    df: pd.DataFrame,
    column_x: str,
    column_y: str,
    max_points: int = 500,
) -> list[dict[str, Any]]:
    subset = df[[column_x, column_y]].dropna()
    if len(subset) > max_points:
        subset = subset.sample(max_points, random_state=42)

    return [
        {"x": _safe(row[column_x]), "y": _safe(row[column_y])}
        for _, row in subset.iterrows()
    ]


def _correlation_data(df: pd.DataFrame, numeric_columns: list[str]) -> dict[str, Any]:
    correlation = df[numeric_columns].corr().round(3)
    return {
        "columns": numeric_columns,
        "matrix": [[_safe(value) for value in row] for row in correlation.values.tolist()],
    }


# ---------------------------------------------------------------------------
# Insights (rule-based)
# ---------------------------------------------------------------------------

def _generate_insights(
    df: pd.DataFrame,
    column_types: dict[str, str],
    numeric_stats: dict[str, Any],
    categorical_stats: dict[str, Any],
    correlation: dict[str, Any] | None,
) -> list[str]:
    insights: list[str] = []

    total_missing = int(df.isna().sum().sum())
    if total_missing > 0:
        pct_missing = round(total_missing / df.size * 100, 1)
        insights.append(
            f"The dataset contains {total_missing} missing value(s) ({pct_missing}% of all cells)."
        )

    for column, stats in numeric_stats.items():
        skewness = stats.get("skewness")
        if skewness is None:
            continue

        if skewness > 1:
            insights.append(
                f"**{column}** is right-skewed (skewness = {skewness:.2f}), "
                "which suggests several large values pull the mean upward."
            )
        elif skewness < -1:
            insights.append(
                f"**{column}** is left-skewed (skewness = {skewness:.2f}), "
                "which suggests several small values pull the mean downward."
            )

    for column, stats in categorical_stats.items():
        if stats["top_value"] and stats["top_freq"]:
            pct_top = round(stats["top_freq"] / stats["count"] * 100, 1)
            insights.append(
                f"The most common value in **{column}** is **'{stats['top_value']}'** "
                f"({stats['top_freq']} occurrences, {pct_top}% of non-null rows)."
            )

    if correlation and len(correlation["columns"]) >= 2:
        columns = correlation["columns"]
        matrix = correlation["matrix"]

        for row_idx in range(len(columns)):
            for col_idx in range(row_idx + 1, len(columns)):
                value = matrix[row_idx][col_idx]
                if value is None or abs(value) < 0.7:
                    continue

                direction = "positive" if value > 0 else "negative"
                strength = "strong" if abs(value) >= 0.85 else "moderate"
                insights.append(
                    f"**{columns[row_idx]}** and **{columns[col_idx]}** have a {strength} "
                    f"{direction} correlation (r = {value:.2f})."
                )

    numeric_count = len([column for column, col_type in column_types.items() if col_type == "numeric"])
    categorical_count = len(
        [column for column, col_type in column_types.items() if col_type == "categorical"]
    )

    insights.append(
        f"Dataset size: **{len(df):,} rows** and **{len(df.columns)} columns** "
        f"({numeric_count} numeric, {categorical_count} categorical)."
    )

    return insights


# ---------------------------------------------------------------------------
# Main entry point
# ---------------------------------------------------------------------------

def analyze_csv(file_bytes: bytes, filename: str) -> dict[str, Any]:
    """
    Parse CSV bytes and return a full analysis dictionary.
    Raise ValueError for invalid or empty files.
    """
    try:
        df = pd.read_csv(io.BytesIO(file_bytes))
    except Exception as exc:
        raise ValueError(f"Could not parse CSV: {exc}")

    if df.empty or len(df.columns) == 0:
        raise ValueError("The uploaded CSV file is empty or has no columns.")

    df.columns = [str(column).strip() for column in df.columns]

    column_types = _detect_types(df)
    numeric_columns = [column for column, col_type in column_types.items() if col_type == "numeric"]
    categorical_columns = [
        column for column, col_type in column_types.items() if col_type == "categorical"
    ]

    numeric_stats = {column: _numeric_stats(df, column) for column in numeric_columns}
    categorical_stats = {column: _categorical_stats(df, column) for column in categorical_columns}

    histograms = {column: _histogram_data(df, column) for column in numeric_columns}
    boxplots = {column: _boxplot_data(df, column) for column in numeric_columns}
    bar_charts = {
        column: _bar_chart_data(categorical_stats[column]) for column in categorical_columns
    }

    scatter = []
    if len(numeric_columns) >= 2:
        scatter = _scatter_data(df, numeric_columns[0], numeric_columns[1])

    correlation = _correlation_data(df, numeric_columns) if len(numeric_columns) >= 2 else None

    insights = _generate_insights(
        df,
        column_types,
        numeric_stats,
        categorical_stats,
        correlation,
    )

    preview_df = df.head(20).fillna("").astype(str)
    preview = preview_df.to_dict(orient="records")

    return {
        "filename": filename,
        "rows": len(df),
        "columns": len(df.columns),
        "missing_total": int(df.isna().sum().sum()),
        "column_names": list(df.columns),
        "column_types": column_types,
        "preview": preview,
        "stats": {
            "numeric": numeric_stats,
            "categorical": categorical_stats,
        },
        "charts": {
            "histograms": histograms,
            "boxplots": boxplots,
            "bar_charts": bar_charts,
            "scatter": scatter,
            "scatter_cols": numeric_columns[:2] if len(numeric_columns) >= 2 else [],
            "correlation": correlation,
        },
        "insights": insights,
    }
