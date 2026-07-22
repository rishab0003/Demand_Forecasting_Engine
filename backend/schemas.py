"""
Pydantic v2 API Schemas.
"""

from pydantic import BaseModel, Field
from typing import List, Optional, Dict, Any

class PredictRequest(BaseModel):
    store_id: str = Field(..., example="STORE_01", description="Store identifier")
    sku_id: str = Field(..., example="SKU_001", description="SKU identifier")
    horizon_days: int = Field(default=30, ge=1, le=90, description="Forecast horizon in days")

class DateForecast(BaseModel):
    date: str
    p10: float
    p50: float
    p90: float

class HistoricalPoint(BaseModel):
    date: str
    sales_volume: float

class PredictResponse(BaseModel):
    store_id: str
    sku_id: str
    model_tier: str
    forecast: List[DateForecast]
    historical: List[HistoricalPoint]

class ScenarioRequest(BaseModel):
    store_id: str = Field(..., example="STORE_01")
    sku_id: str = Field(..., example="SKU_001")
    horizon_days: int = Field(default=30, ge=1, le=90)
    price_change_pct: float = Field(default=0.0, description="Price change percentage e.g. -15.0 for 15% discount")
    promo_days: int = Field(default=0, ge=0, le=30, description="Number of promotional discount days")
    competitor_price_change_pct: float = Field(default=0.0, description="Competitor price change percentage")

class ScenarioResponse(BaseModel):
    store_id: str
    sku_id: str
    price_change_pct: float
    promo_days: int
    competitor_price_change_pct: float
    baseline_forecast: List[DateForecast]
    simulated_forecast: List[DateForecast]
    total_baseline_volume: float
    total_simulated_volume: float
    demand_impact_pct: float

class ModelMetricSchema(BaseModel):
    model_name: str
    mape: float
    rmse: float
    mae: float
    r2: float
    mean_pinball_loss: float

class MetricsResponse(BaseModel):
    metrics: List[ModelMetricSchema]

class StoreSkuResponse(BaseModel):
    stores: List[str]
    skus: List[str]
