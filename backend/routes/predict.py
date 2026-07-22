"""
Forecast API Endpoint Route (/api/v1/predict).
"""

import os
import joblib
import json
import pandas as pd
import numpy as np
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from backend.database import get_db, cache
from backend.schemas import PredictRequest, PredictResponse, DateForecast, HistoricalPoint

router = APIRouter()

# Load models lazily / globally
LGBM_MODEL_PATH = "models/lgbm_model.pkl"
METADATA_PATH = "models/pipeline_metadata.json"
DATASET_PATH = "data/processed/featured_demand.parquet"
RAW_DATASET_PATH = "data/raw/synthetic_demand.parquet"

def get_forecast_engine():
    lgbm_model = joblib.load(LGBM_MODEL_PATH) if os.path.exists(LGBM_MODEL_PATH) else None
    meta = {}
    if os.path.exists(METADATA_PATH):
        with open(METADATA_PATH, "r") as f:
            meta = json.load(f)
    return lgbm_model, meta

@router.post("/predict", response_model=PredictResponse)
def predict_forecast(req: PredictRequest, db: Session = Depends(get_db)):
    """
    Generates 30-day sales volume predictions with 10th, 50th, 90th percentile confidence bands.
    """
    cache_key = f"predict_{req.store_id}_{req.sku_id}_{req.horizon_days}"
    cached = cache.get(cache_key)
    if cached:
        return cached

    # Load featured data
    if os.path.exists(DATASET_PATH):
        df_all = pd.read_parquet(DATASET_PATH)
    elif os.path.exists(RAW_DATASET_PATH):
        df_all = pd.read_parquet(RAW_DATASET_PATH)
    else:
        raise HTTPException(status_code=404, detail="Dataset not found. Please run the training pipeline first.")

    sub_df = df_all[(df_all["store_id"] == req.store_id) & (df_all["sku_id"] == req.sku_id)].sort_values("date")
    if sub_df.empty:
        raise HTTPException(status_code=404, detail=f"No historical records found for Store '{req.store_id}' and SKU '{req.sku_id}'.")

    # Get last 60 days of historical data for visual context
    hist_records = sub_df.tail(60)
    historical_points = [
        HistoricalPoint(date=str(row["date"])[:10], sales_volume=float(row["sales_volume"]))
        for _, row in hist_records.iterrows()
    ]

    lgbm_model, meta = get_forecast_engine()
    feature_names = meta.get("feature_names", [])

    # Prepare future forecast horizon dates
    last_date = pd.to_datetime(sub_df["date"].max())
    future_dates = [last_date + pd.Timedelta(days=i) for i in range(1, req.horizon_days + 1)]

    # Extract recent baseline features for prediction
    last_row = sub_df.iloc[-1].to_dict()
    forecast_list = []

    if lgbm_model and feature_names:
        # Build future feature matrix
        future_rows = []
        recent_sales = sub_df["sales_volume"].values[-30:]
        base_price = float(last_row.get("unit_price", 50.0))

        for idx, fdate in enumerate(future_dates):
            row_feat = last_row.copy()
            row_feat["date"] = fdate
            dow = fdate.dayofweek
            doy = fdate.dayofyear
            month = fdate.month

            row_feat["sin_day_of_week"] = np.sin(2 * np.pi * dow / 7.0)
            row_feat["cos_day_of_week"] = np.cos(2 * np.pi * dow / 7.0)
            row_feat["sin_day_of_year"] = np.sin(2 * np.pi * doy / 365.25)
            row_feat["cos_day_of_year"] = np.cos(2 * np.pi * doy / 365.25)
            row_feat["sin_month"] = np.sin(2 * np.pi * month / 12.0)
            row_feat["cos_month"] = np.cos(2 * np.pi * month / 12.0)
            row_feat["day_of_week"] = dow
            row_feat["month"] = month
            row_feat["is_weekend"] = 1 if dow >= 5 else 0

            # Lags & rolling approximations
            row_feat["sales_lag_1"] = float(np.mean(recent_sales[-1:]))
            row_feat["sales_lag_7"] = float(np.mean(recent_sales[-7:]))
            row_feat["sales_roll_mean_7"] = float(np.mean(recent_sales[-7:]))
            row_feat["sales_roll_std_7"] = float(np.std(recent_sales[-7:]))

            future_rows.append(row_feat)

        future_df = pd.DataFrame(future_rows)
        preds_df = lgbm_model.predict(future_df)

        for i, fdate in enumerate(future_dates):
            forecast_list.append(DateForecast(
                date=fdate.strftime("%Y-%m-%d"),
                p10=round(float(preds_df["p10"].iloc[i]), 1),
                p50=round(float(preds_df["p50"].iloc[i]), 1),
                p90=round(float(preds_df["p90"].iloc[i]), 1)
            ))
        model_tier = "Tier 2: LightGBM Quantile Forecaster"
    else:
        # Fallback baseline forecast calculation
        avg_val = float(np.mean(sub_df["sales_volume"].tail(30).values))
        std_val = float(np.std(sub_df["sales_volume"].tail(30).values)) + 5.0
        for fdate in future_dates:
            forecast_list.append(DateForecast(
                date=fdate.strftime("%Y-%m-%d"),
                p10=max(0.0, round(avg_val - 1.28 * std_val, 1)),
                p50=max(0.0, round(avg_val, 1)),
                p90=max(0.0, round(avg_val + 1.28 * std_val, 1))
            ))
        model_tier = "Tier 1: Baseline Statistical Fallback"

    response = PredictResponse(
        store_id=req.store_id,
        sku_id=req.sku_id,
        model_tier=model_tier,
        forecast=forecast_list,
        historical=historical_points
    )

    cache.set(cache_key, response.model_dump(), ttl_seconds=1800)
    return response
