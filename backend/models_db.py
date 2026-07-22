"""
SQLAlchemy ORM Models for Demand Forecasting Engine.
"""

from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Index
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.database import Base

class Store(Base):
    __tablename__ = "stores"
    
    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    location = Column(String(100), nullable=True)

class SKU(Base):
    __tablename__ = "skus"
    
    id = Column(String(50), primary_key=True, index=True)
    name = Column(String(100), nullable=False)
    category = Column(String(50), nullable=True)
    base_price = Column(Float, nullable=False)

class HistoricalSales(Base):
    __tablename__ = "historical_sales"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    date = Column(String(10), nullable=False, index=True)
    store_id = Column(String(50), ForeignKey("stores.id"), nullable=False, index=True)
    sku_id = Column(String(50), ForeignKey("skus.id"), nullable=False, index=True)
    sales_volume = Column(Float, nullable=False)
    unit_price = Column(Float, nullable=False)
    is_promotion = Column(Integer, default=0)
    is_holiday = Column(Integer, default=0)
    temperature = Column(Float, nullable=True)
    competitor_price = Column(Float, nullable=True)
    
    __table_args__ = (
        Index("idx_store_sku_date", "store_id", "sku_id", "date"),
    )

class ModelMetric(Base):
    __tablename__ = "model_metrics"
    
    id = Column(Integer, primary_key=True, autoincrement=True)
    model_name = Column(String(100), nullable=False)
    mape = Column(Float, nullable=False)
    rmse = Column(Float, nullable=False)
    mae = Column(Float, nullable=False)
    r2 = Column(Float, nullable=False)
    mean_pinball_loss = Column(Float, nullable=False)
    evaluated_at = Column(DateTime, default=datetime.utcnow)
