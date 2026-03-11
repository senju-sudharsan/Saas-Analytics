import pandas as pd
import numpy as np
from datetime import datetime, timedelta
import random

np.random.seed(42)

NUM_RECORDS = 600

regions  = ["North", "South", "East", "West"]
segments = ["Enterprise", "SMB", "Startup"]
products = ["CRM Suite", "Analytics Pro", "Marketing Hub", "Finance Cloud"]

start_date = datetime(2023, 1, 1)

data = []

for _ in range(NUM_RECORDS):

    # Random date across 2 years
    order_date = start_date + timedelta(days=random.randint(0, 730))

    region  = random.choice(regions)
    segment = random.choice(segments)
    product = random.choice(products)

    month = order_date.month

    # ── Seasonality (Q4 uplift) ───────────────
    if month in [10, 11, 12]:
        seasonal_multiplier = 1.35
    elif month in [6, 7]:
        seasonal_multiplier = 1.15
    elif month in [1, 2]:
        seasonal_multiplier = 0.85
    else:
        seasonal_multiplier = 1.00

    # ── Per-order sales (scaled to lakh-range totals) ─
    # Enterprise ~₹600/order, SMB ~₹300/order, Startup ~₹120/order
    # With 4000 orders this produces ₹12–15L total revenue
    if segment == "Enterprise":
        sales = np.random.normal(3000, 600)
    elif segment == "SMB":
        sales = np.random.normal(1500, 300)
    else:
        sales = np.random.normal(600, 120)
    # ── Discount ──────────────────────────────
    discount = round(random.uniform(0, 0.30), 2)

    # ── SaaS profit margin (22–50% base) ──────
    base_margin = random.uniform(0.22, 0.50)
    profit = sales * base_margin
    profit -= sales * discount * 0.35   # discounts erode margin

    # ── Regional performance modifier ─────────
    if region == "North":
        profit *= 1.05
    elif region == "West":
        profit *= 1.08
    elif region == "East":
        profit *= 0.95
    # South: no modifier (1.00)

    data.append({
        "order_date": order_date.strftime("%Y-%m-%d"),
        "region":     region,
        "segment":    segment,
        "product":    product,
        "sales":      round(sales, 2),
        "profit":     round(profit, 2),
        "discount":   discount,
    })

df = pd.DataFrame(data)
df.to_csv("data.csv", index=False)

# ── Sanity check ──────────────────────────────
total_rev    = df["sales"].sum()
total_profit = df["profit"].sum()
avg_margin   = (df["profit"] / df["sales"] * 100).mean()
print(f"Records      : {len(df):,}")
print(f"Total Revenue: ₹{total_rev:,.0f}  ({total_rev/1e5:.2f}L)")
print(f"Total Profit : ₹{total_profit:,.0f}  ({total_profit/1e5:.2f}L)")
print(f"Avg Margin   : {avg_margin:.1f}%")
print("Dataset generated → data.csv")