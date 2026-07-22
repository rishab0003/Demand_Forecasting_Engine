"""
LightGBM Multi-Quantile Forecaster.
Trains 3 LightGBM Gradient Boosted Decision Tree models targeting quantile loss for alpha = 0.1, 0.5, 0.9.
"""

import numpy as np
import pandas as pd
import lightgbm as lgb
from typing import List, Dict, Any, Tuple

class LightGBMQuantileForecaster:
    """
    Tier 2 Multi-Quantile LightGBM Forecaster.
    """
    
    def __init__(self, quantiles: List[float] = None, n_estimators: int = 200, learning_rate: float = 0.05):
        self.quantiles = quantiles or [0.1, 0.5, 0.9]
        self.n_estimators = n_estimators
        self.learning_rate = learning_rate
        self.models: Dict[float, lgb.LGBMRegressor] = {}
        self.feature_names: List[str] = []

    def fit(self, X: pd.DataFrame, y: pd.Series, feature_names: List[str] = None) -> "LightGBMQuantileForecaster":
        """
        Fits separate LightGBM regressors with quantile loss for each target quantile.
        """
        self.feature_names = feature_names or list(X.columns)
        X_train = X[self.feature_names]
        
        for q in self.quantiles:
            print(f"Training LightGBM model for quantile alpha = {q}...")
            model = lgb.LGBMRegressor(
                objective="quantile",
                alpha=q,
                n_estimators=self.n_estimators,
                learning_rate=self.learning_rate,
                num_leaves=31,
                random_state=42,
                n_jobs=-1,
                verbose=-1
            )
            model.fit(X_train, y)
            self.models[q] = model
            
        return self

    def predict(self, X: pd.DataFrame) -> pd.DataFrame:
        """
        Predicts quantile bounds (p10, p50, p90) for feature matrix X.
        """
        X_test = X[self.feature_names]
        preds = {}
        
        for q in self.quantiles:
            key = f"p{int(q * 100)}"
            raw_pred = self.models[q].predict(X_test)
            preds[key] = np.maximum(0.0, raw_pred)
            
        res_df = pd.DataFrame(preds)
        # Ensure monotonic quantiles: p10 <= p50 <= p90
        res_df["p50"] = np.maximum(res_df["p10"], res_df["p50"])
        res_df["p90"] = np.maximum(res_df["p50"], res_df["p90"])
        return res_df

    def get_feature_importances(self) -> pd.DataFrame:
        """
        Returns feature importance table for median model (q=0.5).
        """
        if 0.5 in self.models:
            imp = self.models[0.5].feature_importances_
            return pd.DataFrame({"feature": self.feature_names, "importance": imp}).sort_values("importance", ascending=False)
        return pd.DataFrame()
