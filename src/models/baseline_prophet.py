"""
Baseline Statistical Forecaster.
Provides baseline time-series forecasts using Exponential Smoothing / AutoARIMA / Seasonal Lags.
Outputs median (p50) and quantile confidence intervals (p10, p90).
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple
from statsmodels.tsa.holtwinters import ExponentialSmoothing

class BaselineForecaster:
    """
    Tier 1 Baseline Forecaster using Exponential Smoothing & Historical Residual Quantiles.
    """
    
    def __init__(self, seasonal_periods: int = 7):
        self.seasonal_periods = seasonal_periods
        self.models: Dict[str, Any] = {}
        self.residuals: Dict[str, np.ndarray] = {}
        
    def fit(self, train_df: pd.DataFrame) -> "BaselineForecaster":
        """
        Fits baseline model per (store_id, sku_id) series.
        """
        for (store_id, sku_id), group in train_df.groupby(["store_id", "sku_id"]):
            key = f"{store_id}_{sku_id}"
            y = group.sort_values("date")["sales_volume"].values
            
            if len(y) > 2 * self.seasonal_periods:
                try:
                    model = ExponentialSmoothing(
                        y,
                        trend="add",
                        seasonal="add",
                        seasonal_periods=self.seasonal_periods,
                        initialization_method="estimated"
                    ).fit(disp=False)
                    fitted_values = model.fittedvalues
                    res = y - fitted_values
                    self.models[key] = model
                    self.residuals[key] = res
                except Exception:
                    # Fallback to simple mean/lag model if optimization fails
                    mean_val = float(np.mean(y))
                    self.models[key] = mean_val
                    self.residuals[key] = y - mean_val
            else:
                mean_val = float(np.mean(y))
                self.models[key] = mean_val
                self.residuals[key] = y - mean_val
                
        return self

    def predict(self, test_df: pd.DataFrame, horizon: int = 30) -> pd.DataFrame:
        """
        Predicts p10, p50, p90 sales volume forecasts for each series in test_df.
        """
        results = []
        for (store_id, sku_id), group in test_df.groupby(["store_id", "sku_id"]):
            key = f"{store_id}_{sku_id}"
            group_dates = group.sort_values("date")["date"].values
            n_steps = len(group_dates)
            
            model = self.models.get(key)
            res = self.residuals.get(key, np.array([0.0]))
            
            p10_std = np.percentile(res, 10) if len(res) > 0 else -10.0
            p90_std = np.percentile(res, 90) if len(res) > 0 else 10.0
            
            if hasattr(model, "forecast"):
                try:
                    p50 = model.forecast(steps=n_steps)
                except Exception:
                    p50 = np.full(n_steps, fill_value=np.mean(group["sales_volume"].values))
            elif isinstance(model, float):
                p50 = np.full(n_steps, fill_value=model)
            else:
                p50 = np.full(n_steps, fill_value=100.0)
                
            p50 = np.maximum(0.0, p50)
            p10 = np.maximum(0.0, p50 + p10_std)
            p90 = np.maximum(0.0, p50 + p90_std)
            
            sub_df = pd.DataFrame({
                "date": group_dates,
                "store_id": store_id,
                "sku_id": sku_id,
                "p10": p10,
                "p50": p50,
                "p90": p90
            })
            results.append(sub_df)
            
        return pd.concat(results, ignore_index=True) if results else pd.DataFrame()
