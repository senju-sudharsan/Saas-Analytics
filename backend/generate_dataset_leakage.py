import pandas as pd
import numpy as np
import random
from datetime import datetime, timedelta

np.random.seed(42)

NUM_RECORDS = 800

regions = ["North", "South", "East", "West"]
segments = ["Enterprise", "SMB", "Startup"]
products = ["CRM Suite", "Analytics Pro", "Marketing Hub", "Finance Cloud"]

start_date = datetime(2023, 1, 1)

data = []

for _ in range(NUM_RECORDS):

    order_date = start_date + timedelta(days=random.randint(0, 730))

    region = random.choice(regions)
    segment = random.choice(segments)
    product = random.choice(products)

    # base revenue
    if segment == "Enterprise":
        sales = np.random.normal(2200, 350)

    elif segment == "SMB":
        sales = np.random.normal(900, 180)

    else:
        sales = np.random.normal(400, 80)

    sales = max(150, sales)

    # normal discount
    discount = round(random.uniform(0.05, 0.35), 2)

    # base SaaS margin
    base_margin = random.uniform(0.22, 0.48)

    profit = sales * base_margin

    # discount impact
    profit -= sales * discount * 0.40

    # --- introduce leakage intentionally ---
    if random.random() < 0.10:  # 10% bad deals
        discount = round(random.uniform(0.40, 0.70), 2)
        profit = sales * base_margin - sales * discount * 0.9

    # regional modifier
    if region == "West":
        profit *= 1.08
    elif region == "North":
        profit *= 1.04
    elif region == "East":
        profit *= 0.92

    data.append({
        "order_date": order_date.strftime("%Y-%m-%d"),
        "region": region,
        "segment": segment,
        "product": product,
        "sales": round(sales, 2),
        "profit": round(profit, 2),
        "discount": discount
    })

df = pd.DataFrame(data)

df.to_csv("data_leakage.csv", index=False)

# quick sanity check
loss_orders = df[df["profit"] < 0]

print("Dataset Generated")
print("Total rows:", len(df))
print("Negative profit orders:", len(loss_orders))
print("Total loss exposure:", round(loss_orders["profit"].sum(),2))