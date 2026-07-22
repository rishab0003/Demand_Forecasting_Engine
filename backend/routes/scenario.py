"""
Scenario Simulation API Endpoint Route (/api/v1/simulate).
Evaluates what-if pricing changes, promotions, and competitor dynamics on multi-horizon demand curves.
"""

import os
import json
import joblib
import pandas as pd
import numpy as np
from fastapi import APIRouter, HTTPException, Depends
from sqlalchemy.orm import Session

from backend.database import get_db, cache
from backend.schemas import ScenarioRequest, ScenarioResponse, DateForecast

router = APIRouter()

LGBM_MODEL_PATH = "models/lgbm_model.pkl"
METADATA_PATH = "models/pipeline_metadata.json"
DATASET_PATH = "data/processed/featured_demand.parquet"
RAW_DATASET_PATH = "data/raw/synthetic_demand.parquet"

@router.post("/simulate", response_model=ScenarioResponse)
def simulate_scenario(req: ScenarioRequest, db: Session = Depends(get_db)):
    """
    Evaluates what-if pricing and promotional scenarios on demand curves.
    """
    cache_key = f"sim_{req.store_id}_{req.sku_id}_{req.horizon_days}_{req.price_change_pct}_{req.promo_days}_{req.competitor_price_change_pct}"
    cached = cache.get(cache_key)
    if cached:
        return cached

    if os.path.exists(DATASET_PATH):
        df_all = pd.read_parquet(DATASET_PATH)
    elif os.path.exists(RAW_DATASET_PATH):
        df_all = pd.read_parquet(RAW_DATASET_PATH)
    else:
        raise HTTPException(status_code=404, detail="Dataset not found. Please train models first.")

    sub_df = df_all[(df_all["store_id"] == req.store_id) & (df_all["sku_id"] == req.sku_id)].sort_values("date")
    if sub_df.empty:
        raise HTTPException(status_code=404, detail=f"Store '{req.store_id}' SKU '{req.sku_id}' not found.")

    lgbm_model = joblib.load(LGBM_MODEL_PATH) if os.path.exists(LGBM_MODEL_PATH) else None
    feature_names = []
    if os.path.exists(METADATA_PATH):
        with open(METADATA_PATH, "r") as f:
            feature_names = json.load(f).get("feature_names", [])

    last_date = pd.to_datetime(sub_df["date"].max())
    future_dates = [last_date + pd.Timedelta(days=i) for i in range(1, req.horizon_days + 1)]
    last_row = sub_df.iloc[-1].to_dict()

    base_price = float(last_row.get("unit_price", 50.0))
    comp_price = float(last_row.get("competitor_price", 52.0))
    
    # 1. Baseline Future Feature Matrix
    baseline_rows = []
    simulated_rows = []
    recent_sales = sub_df["sales_volume"].values[-30:]

    for idx, fdate in enumerate(future_dates):
        dow = fdate.dayofweek
        doy = fdate.dayofyear
        month = fdate.month

        # Baseline Feature Row
        b_row = last_row.copy()
        b_row["date"] = fdate
        b_row["unit_price"] = base_price
        b_row["competitor_price"] = comp_price
        b_row["is_promotion"] = 0
        b_row["price_ratio"] = base_price / (comp_price + 1e-5)
        b_row["promo_price_interaction"] = 0.0
        
        b_row["sin_day_of_week"] = np.sin(2 * np.pi * dow / 7.0)
        b_row["cos_day_of_week"] = np.cos(2 * np.pi * dow / 7.0)
        b_row["sin_day_of_year"] = np.sin(2 * np.pi * doy / 365.25)
        b_row["cos_day_of_year"] = np.cos(2 * np.pi * doy / 365.25)
        b_row["sales_lag_1"] = float(np.mean(recent_sales[-1:]))
        b_row["sales_lag_7"] = float(np.mean(recent_sales[-7:]))
        b_row["sales_roll_mean_7"] = float(np.mean(recent_sales[-7:]))
        b_row["sales_roll_std_7"] = float(np.std(recent_sales[-7:]))
        
        baseline_rows.append(b_row)

        # Simulated Feature Row
        s_row = b_row.copy()
        new_unit_price = base_price * (1.0 + req.price_change_pct / 100.0)
        new_comp_price = comp_price * (1.0 + req.competitor_price_change_pct / 100.0)
        is_promo = 1 if idx < req.promo_days else 0

        s_row["unit_price"] = new_unit_price
        s_row["competitor_price"] = new_comp_price
        s_row["is_promotion"] = is_promo
        s_row["price_ratio"] = new_unit_price / (new_comp_price + 1e-5)
        s_row["promo_price_interaction"] = is_promo * new_unit_price
        
        simulated_rows.append(s_row)

    baseline_df = pd.DataFrame(baseline_rows)
    simulated_df = pd.DataFrame(simulated_rows)

    if lgbm_model and feature_names:
        b_preds = lgbm_model.predict(baseline_df)
        s_preds = lgbm_model.predict(simulated_df)
    else:
        # Elasticity math fallback
        elasticity = -1.5
        price_factor = ((1.0 + req.price_change_pct / 100.0) ** elasticity)
        
        avg_val = float(np.mean(recent_sales))
        b_p50 = np.full(req.horizon_days, avg_val)
        
        s_p50 = []
        for i in range(req.horizon_days):
            promo_mult = 1.35 if i < req.promo_days else 1.0
            s_p50.append(avg_val * price_factor * promo_mult)
            
        s_p50 = np.array(s_p50)
        b_preds = pd.DataFrame({"p10": b_p50 * 0.85, "p50": b_p50, "p90": b_p50 * 1.15})
        s_preds = pd.DataFrame({"p10": s_p50 * 0.85, "p50": s_p50, "p90": s_p50 * 1.15})

    baseline_forecast = []
    simulated_forecast = []

    for i, fdate in enumerate(future_dates):
        baseline_forecast.append(DateForecast(
            date=fdate.strftime("%Y-%m-%d"),
            p10=round(float(b_preds["p10"].iloc[i]), 1),
            p50=round(float(b_preds["p50"].iloc[i]), 1),
            p90=round(float(b_preds["p90"].iloc[i]), 1)
        ))
        simulated_forecast.append(DateForecast(
            date=fdate.strftime("%Y-%m-%d"),
            p10=round(float(s_preds["p10"].iloc[i]), 1),
            p50=round(float(s_preds["p50"].iloc[i]), 1),
            p90=round(float(s_preds["p90"].iloc[i]), 1)
        ))

    total_b_vol = sum(f.p50 for f in baseline_forecast)
    total_s_vol = sum(f.p50 for f in simulated_forecast)
    impact_pct = round(((total_s_vol - total_b_vol) / (total_b_vol + 1e-5)) * 100.0, 2)

    response = ScenarioResponse(
        store_id=req.store_id,
        sku_id=req.sku_id,
        price_change_pct=req.price_change_pct,
        promo_days=req.promo_days,
        competitor_price_change_pct=req.competitor_price_change_pct,
        baseline_forecast=baseline_forecast,
        simulated_forecast=simulated_forecast,
        total_baseline_volume=round(total_b_vol, 1),
        total_simulated_volume=round(total_s_vol, 1),
        demand_impact_pct=impact_pct
    )

    cache.set(cache_key, response.model_dump(), ttl_seconds=1800)
    return response
