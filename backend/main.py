from fastapi import FastAPI, Query, UploadFile, File
from fastapi.middleware.cors import CORSMiddleware
import pandas as pd
import numpy as np
import io

# ML engine
from ml_engine import (
    revenue_forecast_model,
    detect_profit_anomalies,
    customer_segmentation
)

app = FastAPI(title="SaaS Analytics BI API")

# ─────────────────────────────────────────────
# CORS
# ─────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ─────────────────────────────────────────────
# Dataset Load
# ─────────────────────────────────────────────
DATASET_PATH = "data.csv"

df = pd.read_csv(DATASET_PATH)
df["order_date"] = pd.to_datetime(df["order_date"])

df["profit_margin"] = ((df["profit"] / df["sales"]) * 100).clip(-100, 100)


# ─────────────────────────────────────────────
# Helper: safe float
# ─────────────────────────────────────────────
def safe_value(val) -> float:

    if val is None:
        return 0.0

    v = float(val)

    if np.isnan(v) or np.isinf(v):
        return 0.0

    return round(v, 2)


# Convert pandas series to chart-friendly format
def series_to_chart(series):

    series.index = series.index.astype(str)

    return [
        {"label": str(k), "value": safe_value(v)}
        for k, v in series.items()
    ]


# ─────────────────────────────────────────────
# Upload Dataset
# ─────────────────────────────────────────────
@app.post("/upload")
async def upload_dataset(file: UploadFile = File(...)):

    global df

    contents = await file.read()

    new_df = pd.read_csv(io.BytesIO(contents))

    new_df["order_date"] = pd.to_datetime(new_df["order_date"])

    new_df["profit_margin"] = (
        (new_df["profit"] / new_df["sales"]) * 100
    ).clip(-100, 100)

    df = new_df

    return {
        "message": "Dataset uploaded successfully",
        "rows": len(df)
    }


# ─────────────────────────────────────────────
# Dashboard Endpoint
# ─────────────────────────────────────────────
@app.get("/dashboard")
def get_dashboard(
    start_date: str = Query(None),
    end_date: str = Query(None),
    region: str = Query(None),
    segment: str = Query(None),
    product: str = Query(None),
):

    filtered = df.copy()

    # ── Filters ──────────────────────────────
    if start_date:
        filtered = filtered[filtered["order_date"] >= start_date]

    if end_date:
        filtered = filtered[filtered["order_date"] <= end_date]

    if region:
        filtered = filtered[filtered["region"] == region]

    if segment:
        filtered = filtered[filtered["segment"] == segment]

    if product:
        filtered = filtered[filtered["product"] == product]

    if filtered.empty:
        return {
            "kpis": {
                "total_revenue": 0,
                "total_profit": 0,
                "avg_profit_margin": 0,
                "forecast_next_month": 0,
            },
            "revenue_trend": [],
            "profit_trend": [],
            "segment_profit": [],
            "regional_profit": [],
            "top_products": [],
            "discount_profit_correlation": 0.0,
            "revenue_leakage": {"count": 0, "total_loss": 0},
            "volatility_index": [],
            "ml_forecast": {"prediction": 0, "accuracy": 0},
            "anomaly_detection": {"count": 0, "loss": 0},
            "customer_segments": {}
        }

    # ── KPIs ──────────────────────────────────
    total_revenue = safe_value(filtered["sales"].sum())
    total_profit = safe_value(filtered["profit"].sum())
    avg_margin = safe_value(filtered["profit_margin"].mean())

    # ── Revenue Trend ─────────────────────────
    revenue_trend = (
        filtered.groupby(filtered["order_date"].dt.to_period("M"))["sales"]
        .sum()
    )

    # ── Profit Trend ──────────────────────────
    profit_trend = (
        filtered.groupby(filtered["order_date"].dt.to_period("M"))["profit"]
        .sum()
    )

    # ── Segment Profit ────────────────────────
    segment_profit = filtered.groupby("segment")["profit"].sum()

    # ── Regional Profit ───────────────────────
    regional_profit = filtered.groupby("region")["profit"].sum()

    # ── Top Products ──────────────────────────
    top_products = (
        filtered.groupby("product")["profit"]
        .sum()
        .sort_values(ascending=False)
        .head(5)
    )

    # ── Discount–Profit Correlation ───────────
    if len(filtered) > 1:

        discount_corr = float(
            filtered[["discount", "profit"]]
            .corr(method="spearman")
            .iloc[0, 1]
        )

        if np.isnan(discount_corr):
            discount_corr = 0.0

    else:
        discount_corr = 0.0

    # ── Revenue Leakage ───────────────────────
    negative_orders = filtered[filtered["profit"] < 0]

    leakage_count = int(len(negative_orders))
    leakage_total = safe_value(negative_orders["profit"].sum())

    # ── Volatility ────────────────────────────
    volatility = (
        filtered.groupby(filtered["order_date"].dt.to_period("M"))["sales"]
        .std()
        .fillna(0)
    )

    if volatility.max() != 0:
        volatility = volatility / volatility.max()

    # ── Forecast (trend projection) ───────────
    revenue_trend_vals = revenue_trend.copy()

    if len(revenue_trend_vals) > 1:

        growth_rate = (
            revenue_trend_vals.pct_change()
            .replace([np.inf, -np.inf], np.nan)
            .dropna()
            .mean()
        )

        if np.isnan(growth_rate):
            growth_rate = 0.0

        forecast_next = safe_value(
            revenue_trend_vals.iloc[-1] * (1 + growth_rate)
        )

    elif len(revenue_trend_vals) == 1:

        forecast_next = safe_value(revenue_trend_vals.iloc[-1])

    else:
        forecast_next = 0.0

    # ── Machine Learning Models ───────────────
    ml_forecast = revenue_forecast_model(filtered)

    anomaly_detection = detect_profit_anomalies(filtered)

    customer_segments = customer_segmentation(filtered)

    # Convert index to string
    revenue_trend.index = revenue_trend.index.astype(str)
    profit_trend.index = profit_trend.index.astype(str)
    volatility.index = volatility.index.astype(str)

    # ── Response ──────────────────────────────
    return {

        "kpis": {
            "total_revenue": total_revenue,
            "total_profit": total_profit,
            "avg_profit_margin": avg_margin,
            "forecast_next_month": forecast_next,
        },

        "revenue_trend": series_to_chart(revenue_trend),

        "profit_trend": series_to_chart(profit_trend),

        "segment_profit": series_to_chart(segment_profit),

        "regional_profit": series_to_chart(regional_profit),

        "top_products": series_to_chart(top_products),

        "discount_profit_correlation": round(discount_corr, 4),

        "revenue_leakage": {
            "count": leakage_count,
            "total_loss": leakage_total,
        },

        "volatility_index": series_to_chart(volatility),

        "ml_forecast": ml_forecast,

        "anomaly_detection": anomaly_detection,

        "customer_segments": customer_segments,
    }