"""
Synthetic Data Generator for Multi-Horizon Demand Forecasting Engine.
Generates 3 years of daily transactional records for 10 real-world retail stores and 50 real-world product SKUs (547,500 rows).
Incorporates trend, multi-frequency seasonality, price elasticity, promotions, holidays, temperature, and stockout noise.
"""

import os
import argparse
import numpy as np
import pandas as pd
from datetime import datetime, timedelta

# Real-World Store Locations
REAL_STORES = [
    "Seattle Downtown Flagship",
    "Chicago Logistics Hub",
    "Austin Metro Outlet",
    "New York Midtown Superstore",
    "San Francisco Bay Store",
    "Miami Beach Retail",
    "Dallas Galleria",
    "Boston Commons Store",
    "Denver Mountain Outlet",
    "Atlanta Peachtree Hub"
]

# Real-World Product Catalog Items (50 SKUs)
REAL_SKUS = [
    "Organic Espresso Beans (1kg)",
    "Wireless Noise-Canceling Headphones",
    "Ultra-HD Smart TV 55\"",
    "Ergonomic Office Chair",
    "Stainless Steel Water Bottle",
    "Premium Dark Chocolate Bar",
    "Smart Fitness Watch",
    "Pro Gaming Laptop 16\"",
    "Eco-Friendly Laundry Pods",
    "Aura Bluetooth Speaker",
    "Mechanical Gaming Keyboard",
    "Cold Brew Coffee Maker",
    "Air Purifier Pro",
    "Robot Vacuum Cleaner",
    "Wireless Charging Pad",
    "Noise-Isolating Earbuds",
    "4K Action Camera",
    "Electric Standing Desk",
    "Memory Foam Mattress Pad",
    "Insulated Stainless Tumbler",
    "Artisanal Whole Bean Coffee",
    "Smart Fitness Tracker Band",
    "Portable Power Bank 20k",
    "High-Speed HDMI 2.1 Cable",
    "Ceramic Nonstick Frying Pan",
    "Cast Iron Dutch Oven 6Qt",
    "Smart LED Desk Lamp",
    "Adjustable Dumbbell Set",
    "Yoga Mat Non-Slip",
    "Trail Running Shoes",
    "Hydration Backpack 2L",
    "Waterproof Bluetooth Speaker",
    "Compact Air Fryer 4Qt",
    "Single Serve Espresso Machine",
    "Stainless Steel Chef Knife",
    "Bamboo Cutting Board Set",
    "Thermal Blackout Curtains",
    "Aromatherapy Essential Diffuser",
    "Sonic Electric Toothbrush",
    "Weighted Blanket 15lbs",
    "Microfiber Sheet Set Queen",
    "Down Alternative Pillow 2pk",
    "Smart Wi-Fi Security Camera",
    "Video Doorbell Pro",
    "Smart Thermostat HD",
    "Portable Solar Generator",
    "Heavy-Duty Storage Bins 4pk",
    "Foldable Camping Chair",
    "Insulated Cooler 30Can",
    "Compact Travel Umbrellas 2pk"
]

def generate_synthetic_dataset(
    start_date: str = "2023-01-01",
    days: int = 1095,  # 3 years
    output_dir: str = "data/raw",
    seed: int = 42
) -> pd.DataFrame:
    """
    Generate synthetic time-series data for multi-SKU retail demand forecasting.
    """
    np.random.seed(seed)
    
    dates = pd.date_range(start=start_date, periods=days, freq="D")
    stores = REAL_STORES
    skus = REAL_SKUS
    num_stores = len(stores)
    num_skus = len(skus)
    
    # Create store x sku x date grid
    index = pd.MultiIndex.from_product([dates, stores, skus], names=["date", "store_id", "sku_id"])
    df = pd.DataFrame(index=index).reset_index()
    
    total_records = len(df)
    print(f"Generating {total_records:,} records for {num_stores} real-world stores, {num_skus} product SKUs over {days} days...")
    
    # Base SKU parameters (price, base demand elasticity)
    sku_base_prices = {sku: np.round(np.random.uniform(12.0, 280.0), 2) for sku in skus}
    sku_elasticities = {sku: np.random.uniform(-2.5, -0.8) for sku in skus} # Price elasticity coefficient
    sku_base_volumes = {sku: np.random.randint(50, 450) for sku in skus}
    store_scale_factors = {store: np.random.uniform(0.75, 1.45) for store in stores}
    
    df["base_price"] = df["sku_id"].map(sku_base_prices)
    df["elasticity"] = df["sku_id"].map(sku_elasticities)
    df["base_volume"] = df["sku_id"].map(sku_base_volumes) * df["store_id"].map(store_scale_factors)
    
    # 1. Calendar & Time Features
    day_of_year = df["date"].dt.dayofyear.values
    day_of_week = df["date"].dt.dayofweek.values  # 0=Mon, 6=Sun
    month = df["date"].dt.month.values
    t = (df["date"] - pd.to_datetime(start_date)).dt.days.values
    
    # 2. Trend & Seasonality Components
    trend = 1.0 + 0.00015 * t
    dow_effect = np.where(day_of_week == 5, 1.45, np.where(day_of_week == 6, 1.35, np.where(day_of_week == 4, 1.20, 0.90)))
    annual_seasonality = 1.0 + 0.22 * np.sin(2 * np.pi * day_of_year / 365.25) + 0.12 * np.cos(4 * np.pi * day_of_year / 365.25)
    
    # 3. Holiday Features (Black Friday / Cyber Monday / Christmas / Thanksgiving / US Holidays)
    is_holiday = np.where(
        (month == 12) & (df["date"].dt.day >= 20) & (df["date"].dt.day <= 25), 1,
        np.where((month == 11) & (df["date"].dt.day >= 24) & (df["date"].dt.day <= 29), 1,
        np.where((month == 7) & (df["date"].dt.day == 4), 1,
        np.where((month == 1) & (df["date"].dt.day == 1), 1, 0)))
    )
    df["is_holiday"] = is_holiday
    holiday_effect = np.where(is_holiday == 1, 1.68, 1.0)
    
    # 4. Temperature Simulation
    base_temp = 18.0 + 15.0 * np.sin(2 * np.pi * (day_of_year - 105) / 365.25)
    temp_noise = np.random.normal(0, 3.0, size=total_records)
    df["temperature"] = np.round(base_temp + temp_noise, 1)
    
    # 5. Marketing Promotions & Pricing Dynamics
    promo_prob = np.random.uniform(0, 1, size=total_records)
    is_promotion = (promo_prob < 0.12).astype(int)
    df["is_promotion"] = is_promotion
    
    discount_rate = np.where(is_promotion == 1, np.random.uniform(0.10, 0.30, size=total_records), 0.0)
    df["unit_price"] = np.round(df["base_price"] * (1.0 - discount_rate), 2)
    
    competitor_variation = np.random.uniform(-0.15, 0.15, size=total_records)
    df["competitor_price"] = np.round(df["base_price"] * (1.0 + competitor_variation), 2)
    
    # 6. Price Elasticity & Promotional Uplift Effect
    price_ratio = df["unit_price"] / df["base_price"]
    price_effect = np.power(price_ratio, df["elasticity"])
    promo_uplift = np.where(is_promotion == 1, 1.40, 1.0)
    competitor_ratio = df["unit_price"] / df["competitor_price"]
    competitor_effect = np.power(competitor_ratio, -0.5)
    
    # 7. Synthesize Demand Volume
    expected_volume = (
        df["base_volume"]
        * trend
        * dow_effect
        * annual_seasonality
        * holiday_effect
        * price_effect
        * promo_uplift
        * competitor_effect
    )
    
    noise = np.random.gamma(shape=10.0, scale=0.1, size=total_records)
    raw_sales = expected_volume * noise
    
    # 8. Simulate Stockout Events
    stockout_mask = np.random.uniform(0, 1, size=total_records) < 0.015
    sales_volume = np.where(stockout_mask, 0.0, np.round(raw_sales, 0))
    df["sales_volume"] = np.maximum(0.0, sales_volume)
    
    # Clean up temporary helper columns
    df = df.drop(columns=["base_price", "elasticity", "base_volume"])
    
    # Save to disk
    os.makedirs(output_dir, exist_ok=True)
    parquet_path = os.path.join(output_dir, "synthetic_demand.parquet")
    csv_path = os.path.join(output_dir, "synthetic_demand.csv")
    
    try:
        df.to_parquet(parquet_path, index=False)
    except Exception as e:
        print(f"Parquet engine fallback note: {e}. Saving to CSV.")
        
    df.to_csv(csv_path, index=False)
    
    print(f"Data generation complete! Saved to {csv_path} ({os.path.getsize(csv_path)/1e6:.2f} MB)")
    return df

if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Generate synthetic retail demand dataset with real store and product names.")
    parser.add_argument("--days", type=int, default=1095, help="Number of daily records (default 1095 = 3 years)")
    parser.add_argument("--outdir", type=str, default="data/raw", help="Output directory")
    args = parser.parse_args()
    
    generate_synthetic_dataset(days=args.days, output_dir=args.outdir)
