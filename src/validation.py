"""
Temporal Cross-Validation Module.
Provides expanding window time-series splits to prevent lookahead data leakage during model validation.
"""

import numpy as np
import pandas as pd
from typing import Generator, Tuple, List

class TimeSeriesRollingSplit:
    """
    Expanding-Window Time-Series Cross Validation Splitter.
    Generates (train_indices, val_indices) for sequential temporal splits.
    """
    
    def __init__(self, n_splits: int = 5, forecast_horizon: int = 30, min_train_days: int = 365):
        self.n_splits = n_splits
        self.forecast_horizon = forecast_horizon
        self.min_train_days = min_train_days

    def split(self, df: pd.DataFrame) -> Generator[Tuple[np.ndarray, np.ndarray], None, None]:
        """
        Yields train and validation index arrays based on unique dates.
        """
        df = df.sort_values("date").reset_index(drop=True)
        unique_dates = df["date"].drop_duplicates().sort_values().values
        total_dates = len(unique_dates)
        
        if total_dates < self.min_train_days + self.forecast_horizon:
            raise ValueError(f"Insufficient unique dates ({total_dates}) for min_train_days ({self.min_train_days}) and horizon ({self.forecast_horizon}).")
            
        # Calculate step size between splits
        available_val_dates = total_dates - self.min_train_days
        step_size = max(1, (available_val_dates - self.forecast_horizon) // (self.n_splits - 1)) if self.n_splits > 1 else available_val_dates
        
        for i in range(self.n_splits):
            train_end_idx = self.min_train_days + i * step_size
            val_end_idx = min(total_dates, train_end_idx + self.forecast_horizon)
            
            if train_end_idx >= total_dates:
                break
                
            train_dates = unique_dates[:train_end_idx]
            val_dates = unique_dates[train_end_idx:val_end_idx]
            
            train_indices = df[df["date"].isin(train_dates)].index.values
            val_indices = df[df["date"].isin(val_dates)].index.values
            
            yield train_indices, val_indices

if __name__ == "__main__":
    dates = pd.date_range("2023-01-01", periods=500, freq="D")
    df = pd.DataFrame({"date": np.repeat(dates, 2), "val": np.random.randn(1000)})
    cv = TimeSeriesRollingSplit(n_splits=5, forecast_horizon=30, min_train_days=300)
    for fold, (train_idx, val_idx) in enumerate(cv.split(df)):
        print(f"Fold {fold+1}: Train size = {len(train_idx)}, Val size = {len(val_idx)}")
