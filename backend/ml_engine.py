import pandas as pd

from sklearn.ensemble import RandomForestRegressor, IsolationForest
from sklearn.cluster import KMeans
from sklearn.preprocessing import LabelEncoder
from sklearn.model_selection import train_test_split


# -----------------------------------------------------
# Preprocessing
# -----------------------------------------------------

def preprocess_data(df):

    df = df.copy()

    encoders = {}

    categorical_columns = ["region", "segment", "product"]

    for col in categorical_columns:
        le = LabelEncoder()
        df[col] = le.fit_transform(df[col])
        encoders[col] = le

    return df, encoders


# -----------------------------------------------------
# Revenue Prediction Model
# -----------------------------------------------------

def revenue_forecast_model(df):

    df_encoded, encoders = preprocess_data(df)

    features = ["region", "segment", "product", "discount", "sales"]
    target = "profit"

    X = df_encoded[features]
    y = df_encoded[target]

    X_train, X_test, y_train, y_test = train_test_split(
        X,
        y,
        test_size=0.2,
        random_state=42
    )

    model = RandomForestRegressor(
        n_estimators=200,
        max_depth=8,
        random_state=42
    )

    model.fit(X_train, y_train)

    accuracy = model.score(X_test, y_test)

    avg_features = X.mean().values.reshape(1, -1)

    prediction = model.predict(avg_features)[0]

    return {
        "prediction": float(prediction),
        "accuracy": float(accuracy)
    }


# -----------------------------------------------------
# Profit Anomaly Detection
# -----------------------------------------------------

def detect_profit_anomalies(df):

    model = IsolationForest(
        contamination=0.02,
        random_state=42
    )

    features = df[["sales", "profit", "discount"]]

    df = df.copy()

    df["anomaly"] = model.fit_predict(features)

    anomalies = df[df["anomaly"] == -1]

    return {
        "count": int(len(anomalies)),
        "loss": float(anomalies["profit"].sum())
    }


# -----------------------------------------------------
# Customer Segmentation
# -----------------------------------------------------

def customer_segmentation(df):

    df = df.copy()

    features = df[["sales", "profit", "discount"]]

    kmeans = KMeans(
        n_clusters=3,
        random_state=42
    )

    df["cluster"] = kmeans.fit_predict(features)

    cluster_counts = df.groupby("cluster").size().to_dict()

    return cluster_counts