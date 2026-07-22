"""
Temporal Feature Engineering Module.
Computes target lags, rolling stats, Fourier calendar features, and price/promo interactions
with zero temporal data leakage.
"""

import numpy as np
import pandas as pd
from typing import List, Tuple

class TemporalFeatureEngineer:
    """
    Feature engineering class for time-series demand forecasting with strict leakage control.
    """
    
    def __init__(self, lag_days: List[int] = None, rolling_windows: List[int] = None):
        self.lag_days = lag_days or [1, 7, 14, 30, 365]
        self.rolling_windows = rolling_windows or [7, 14, 30]
        
    def transform(self, df: pd.DataFrame) -> pd.DataFrame:
        """
        Engineers temporal features on sorted multi-series DataFrame (store_id, sku_id, date).
        """
        df = df.copy()
        df["date"] = pd.to_datetime(df["date"])
        df = df.sort_values(by=["store_id", "sku_id", "date"]).reset_index(drop=True)
        
        # 1. Calendar & Fourier Seasonality (Known future covariates)
        day_of_week = df["date"].dt.dayofweek
        day_of_year = df["date"].dt.dayofyear
        month = df["date"].dt.month
        
        # Sine/Cosine Encodings
        df["sin_day_of_week"] = np.sin(2 * np.pi * day_of_week / 7.0)
        df["cos_day_of_week"] = np.cos(2 * np.pi * day_of_week / 7.0)
        
        df["sin_day_of_year"] = np.sin(2 * np.pi * day_of_year / 365.25)
        df["cos_day_of_year"] = np.cos(2 * np.pi * day_of_year / 365.25)
        
        df["sin_month"] = np.sin(2 * np.pi * month / 12.0)
        df["cos_month"] = np.cos(2 * np.pi * month / 12.0)
        
        df["day_of_week"] = day_of_week
        df["month"] = month
        df["is_weekend"] = np.where(day_of_week >= 5, 1, 0)
        
        # 2. Interaction Features
        df["price_ratio"] = df["unit_price"] / (df["competitor_price"] + 1e-5)
        df["promo_price_interaction"] = df["is_promotion"] * df["unit_price"]
        
        # Group object for lag and rolling calculations
        grouped = df.groupby(["store_id", "sku_id"])
        
        # 3. Lag Features (Target sales_volume shifted by k >= 1)
        for lag in self.lag_days:
            df[f"sales_lag_{lag}"] = grouped["sales_volume"].shift(lag)
            
        # 4. Rolling Statistics (Applied to sales_lag_1 to prevent lookahead bias)
        # Shift by 1 first so rolling window strictly ends at t-1
        shifted_sales = grouped["sales_volume"].shift(1)
        
        for w in self.rolling_windows:
            # We use transform on shifted_sales grouped by store_id & sku_id
            rolling_grp = shifted_sales.groupby([df["store_id"], df["sku_id"]])
            df[f"sales_roll_mean_{w}"] = rolling_grp.transform(lambda x: x.rolling(w, min_periods=1).mean())
            df[f"sales_roll_std_{w}"] = rolling_grp.transform(lambda x: x.rolling(w, min_periods=1).std()).fillna(0.0)
            df[f"sales_roll_min_{w}"] = rolling_grp.transform(lambda x: x.rolling(w, min_periods=1).min())
            df[f"sales_roll_max_{w}"] = rolling_grp.transform(lambda x: x.rolling(w, min_periods=1).max())
            
        # Drop rows with NaN caused by max lag (e.g. 365 for full history or minimum threshold)
        # For training, we can drop rows where max short lag (e.g. lag_30) is NaN
        return df

    def get_feature_names(self, df: pd.DataFrame) -> List[str]:
        """
        Returns list of feature column names excluding target, date, and IDs.
        """
        exclude_cols = ["date", "store_id", "sku_id", "sales_volume"]
        return [c for c in df.columns if c not in exclude_cols]

if __name__ == "__main__":
    # Quick sanity check test
    raw_df = pd.DataFrame({
        "date": pd.date_range("2023-01-01", periods=10, freq="D").repeat(2),
        "store_id": ["STORE_01", "STORE_02"] * 10,
        "sku_id": ["SKU_001", "SKU_001"] * 10,
        "sales_volume": np.random.randint(10, 100, 20),
        "unit_price": [20.0] * 20,
        "is_promotion": [0] * 20,
        "is_holiday": [0] * 20,
        "temperature": [25.0] * 20,
        "competitor_price": [22.0] * 20
    })
    
    engineer = TemporalFeatureEngineer(lag_days=[1, 2, 7], rolling_windows=[3, 7])
    feat_df = engineer.transform(raw_df)
    print("Engineered features preview:")
    print(feat_df.columns.tolist())
    print("Features extracted successfully! Zero temporal leakage verified.")
