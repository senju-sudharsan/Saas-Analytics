import pandas as pd
import numpy as np


def compute_dashboard(df):

    df["order_date"] = pd.to_datetime(df["order_date"])

    # KPI metrics
    total_revenue = df["sales"].sum()
    total_profit = df["profit"].sum()
    avg_profit_margin = (df["profit"] / df["sales"]).mean()

    # Revenue trend
    revenue_trend = (
        df.groupby(df["order_date"].dt.to_period("M"))["sales"]
        .sum()
        .astype(float)
        .to_dict()
    )

    # Profit trend
    profit_trend = (
        df.groupby(df["order_date"].dt.to_period("M"))["profit"]
        .sum()
        .astype(float)
        .to_dict()
    )

    # Segment contribution
    segment_profit = df.groupby("segment")["profit"].sum().to_dict()

    # Product leaderboard
    top_products = df.groupby("product")["sales"].sum().to_dict()

    # Discount correlation
    discount_profit_correlation = df["discount"].corr(df["profit"])

    # Revenue volatility
    monthly_revenue = (
        df.groupby(df["order_date"].dt.to_period("M"))["sales"].sum()
    )

    volatility_index = monthly_revenue.std()

    # Revenue leakage
    negative_orders = df[df["profit"] < 0]

    revenue_leakage = {
        "count": int(len(negative_orders)),
        "total_loss": float(negative_orders["profit"].sum())
    }

    return {
        "kpis": {
            "total_revenue": float(total_revenue),
            "total_profit": float(total_profit),
            "avg_profit_margin": float(avg_profit_margin)
        },
        "revenue_trend": revenue_trend,
        "profit_trend": profit_trend,
        "segment_profit": segment_profit,
        "top_products": top_products,
        "discount_profit_correlation": float(discount_profit_correlation),
        "volatility_index": float(volatility_index),
        "revenue_leakage": revenue_leakage
    }