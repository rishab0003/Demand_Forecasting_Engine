"""
Evaluator Module.
Calculates MAPE, RMSE, MAE, R^2, and Pinball Quantile Loss across model tiers.
Generates comparative benchmarking summary table.
"""

import numpy as np
import pandas as pd
from typing import Dict, Any, List

class ForecastEvaluator:
    """
    Evaluation metrics calculator and benchmarking engine for demand forecasting.
    """
    
    @staticmethod
    def mape(y_true: np.ndarray, y_pred: np.ndarray, eps: float = 1e-5) -> float:
        """Mean Absolute Percentage Error."""
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        return float(np.mean(np.abs((y_true - y_pred) / (y_true + eps))) * 100.0)

    @staticmethod
    def rmse(y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """Root Mean Squared Error."""
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        return float(np.sqrt(np.mean((y_true - y_pred) ** 2)))

    @staticmethod
    def mae(y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """Mean Absolute Error."""
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        return float(np.mean(np.abs(y_true - y_pred)))

    @staticmethod
    def r2_score(y_true: np.ndarray, y_pred: np.ndarray) -> float:
        """R^2 Coefficient of Determination."""
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        ss_res = np.sum((y_true - y_pred) ** 2)
        ss_tot = np.sum((y_true - np.mean(y_true)) ** 2)
        if ss_tot == 0:
            return 0.0
        return float(1.0 - (ss_res / ss_tot))

    @staticmethod
    def pinball_loss(y_true: np.ndarray, y_pred: np.ndarray, quantile: float) -> float:
        """Pinball (Quantile) Loss for a given target quantile q in (0, 1)."""
        y_true, y_pred = np.array(y_true), np.array(y_pred)
        err = y_true - y_pred
        loss = np.maximum(quantile * err, (quantile - 1.0) * err)
        return float(np.mean(loss))

    def evaluate_model(self, y_true: np.ndarray, p10: np.ndarray, p50: np.ndarray, p90: np.ndarray, model_name: str) -> Dict[str, Any]:
        """
        Computes all evaluation metrics for a model predictions dict.
        """
        metrics = {
            "model_name": model_name,
            "mape": self.mape(y_true, p50),
            "rmse": self.rmse(y_true, p50),
            "mae": self.mae(y_true, p50),
            "r2": self.r2_score(y_true, p50),
            "pinball_loss_p10": self.pinball_loss(y_true, p10, 0.1),
            "pinball_loss_p50": self.pinball_loss(y_true, p50, 0.5),
            "pinball_loss_p90": self.pinball_loss(y_true, p90, 0.9),
            "mean_pinball_loss": float(np.mean([
                self.pinball_loss(y_true, p10, 0.1),
                self.pinball_loss(y_true, p50, 0.5),
                self.pinball_loss(y_true, p90, 0.9)
            ]))
        }
        return metrics

    def generate_benchmark_table(self, model_evals: List[Dict[str, Any]]) -> pd.DataFrame:
        """
        Generates clean comparison DataFrame across baseline, LightGBM, and TFT PyTorch models.
        """
        df = pd.DataFrame(model_evals)
        # Format metrics into readable table
        formatted_df = pd.DataFrame({
            "Model Tier": df["model_name"],
            "MAPE (%)": df["mape"].round(2),
            "RMSE": df["rmse"].round(2),
            "MAE": df["mae"].round(2),
            "R² Score": df["r2"].round(4),
            "Mean Pinball Loss": df["mean_pinball_loss"].round(3)
        })
        return formatted_df

if __name__ == "__main__":
    y_true = np.array([100, 120, 130, 90, 110])
    p10 = y_true * 0.85
    p50 = y_true * 0.98
    p90 = y_true * 1.15
    evaluator = ForecastEvaluator()
    res = evaluator.evaluate_model(y_true, p10, p50, p90, "Sample Model")
    print("Metrics computation test:", res)
