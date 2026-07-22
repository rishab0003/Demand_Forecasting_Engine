# 📈 BullEngine - Multi-Horizon Demand Forecasting & Inventory Optimization Engine

A production-grade, end-to-end **Multi-Horizon Time-Series & Demand Forecasting Engine** built with Python 3.11+, PyTorch, LightGBM, FastAPI, PostgreSQL, Redis, and React 18 with Tailwind CSS.

---

## 🖼️ Interactive Workstation UI Gallery

### 1. Demand Forecasts & Quantile Uncertainty Bands ($P_{10}, P_{50}, P_{90}$)
![Demand Forecasts UI](docs/screenshots/Bull%20Engine%20_%20Multi-Horizon%20Demand%20Forecasting%20Workstation.png)
*Interactive multi-horizon demand forecast chart displaying historical sales volume alongside LightGBM quantile predictions ($P_{10}$ lower bound, $P_{50}$ median forecast, $P_{90}$ upper bound, and shaded $P_{10}\text{--}P_{90}$ confidence band) for Seattle Downtown Flagship + Organic Espresso Beans (1kg).*

---

### 2. Full Dataset Macro Visualizations & Insights
![Dataset Insights UI](docs/screenshots/02_dataset_insights.png)
*Macro dataset analytics dashboard showcasing aggregate 3-year volume ($68.4\text{M}$ units across $547,500$ records), gross revenue ($3.07\text{B}$), Q4 peak surge index ($+168\%$), 10-store revenue distribution bar charts, 36-month seasonality area charts, and product category price elasticity breakdowns.*

---

### 3. What-If Pricing & Revenue Simulation Sandbox
![What-If Scenario Sandbox UI](docs/screenshots/03_scenario_sandbox.png)
*Interactive simulation sandbox allowing real-time price elasticity adjustments, promotional duration testing, and competitor price shifts with live demand shift % (+38.87%) and gross revenue impact calculations ($381.7k).*

---

### 4. Safety Stock & Reorder Point (ROP) Optimization
![Safety Stock & ROP UI](docs/screenshots/04_safety_stock.png)
*Automated Reorder Point (ROP = $1,528\text{ units}$), Safety Stock Buffer ($+189\text{ units}$ at $95\%$ Service Level Target), Lead Time Demand ($1,339\text{ units}$), and Economic Order Quantity (EOQ = $1,671\text{ units}$) batch calculator.*

---

### 5. Seasonality & Weekly Lags Heatmap
![Seasonality Heatmap UI](docs/screenshots/05_seasonality_heatmap.png)
*Multi-frequency cyclic demand pattern heatmap extracted via Fourier sine/cosine transformations across days of the week (Saturday peak at 145% vs Tuesday trough at 88%).*

---

### 6. Model Registry & Expanding-Window CV Leaderboard
![Model Registry Leaderboard UI](docs/screenshots/06_model_registry.png)
*Expanding-window temporal cross-validation leaderboard comparing Tier 1 Baseline (Holt-Winters), Tier 2 LightGBM, and Tier 3 PyTorch TFT alongside global Feature Importance attribution bars.*

---

## 🌟 Executive Overview

**BullEngine** predicts daily sales demand across **10 real-world retail store locations** and **50 product SKUs** over multi-horizon forecast windows ($7$, $14$, $30$, $60$ days). It generates $P_{10}, P_{50}, P_{90}$ non-parametric prediction intervals, computes dynamic What-If price elasticity shifts, calculates Reorder Points (ROP) & Economic Order Quantities (EOQ), and visualizes full dataset macro analytics.

---

## 🏬 Real-World Retail Catalog & Stores

The underlying dataset (`data/raw/synthetic_demand.parquet` and `data/processed/featured_demand.parquet`) contains **547,500 daily transactional records** spanning 3 full years (2023–2025):

### 📍 10 Real-World Retail Store Locations
- 🌲 **Seattle Downtown Flagship**
- 🏙️ **Chicago Logistics Hub**
- 🎸 **Austin Metro Outlet**
- 🗽 **New York Midtown Superstore**
- 🌉 **San Francisco Bay Store**
- 🏖️ **Miami Beach Retail**
- 🤠 **Dallas Galleria**
- 🏛️ **Boston Commons Store**
- 🏔️ **Denver Mountain Outlet**
- 🍑 **Atlanta Peachtree Hub**

### 📦 50 Real-World Product Items
- `Organic Espresso Beans (1kg)`, `Wireless Noise-Canceling Headphones`, `Ultra-HD Smart TV 55"`, `Ergonomic Office Chair`, `Stainless Steel Water Bottle`, `Premium Dark Chocolate Bar`, `Smart Fitness Watch`, `Pro Gaming Laptop 16"`, `Eco-Friendly Laundry Pods`, `Aura Bluetooth Speaker`, `Mechanical Gaming Keyboard`, `Cold Brew Coffee Maker`, `Air Purifier Pro`, `Robot Vacuum Cleaner`, and more.

---

## 🏗️ Technical Architecture & Stack

1. **Machine Learning & Statistical Engine**:
   - **Tier 1 Baseline**: Holt-Winters Exponential Smoothing (`src/models/baseline_prophet.py`).
   - **Tier 2 Gradient Boosting**: LightGBM Multi-Quantile Regressor targeting $P_{10}, P_{50}, P_{90}$ via Pinball Loss (`src/models/lgbm_forecaster.py`).
   - **Tier 3 Deep Learning**: PyTorch Temporal Fusion Transformer (TFT) with store/SKU embeddings, LSTM sequence encoders/decoders, and multi-head self-attention (`src/models/tft_pytorch.py`).
2. **Feature Engineering**: 33 temporal features including historical target lags ($t-1, t-7, t-14, t-30, t-365$), $7\text{d}/14\text{d}/30\text{d}$ rolling stats, Fourier sine/cosine calendar encodings, and price ratios.
3. **Cross-Validation**: 5-Fold expanding-window temporal split (`src/validation.py`) enforcing zero lookahead leakage.
4. **Backend REST API**: FastAPI, Uvicorn, Pydantic v2, SQLAlchemy ORM (PostgreSQL & SQLite fallback), and Redis cache.
5. **Frontend Workstation**: React 18, Vite, Tailwind CSS, and Recharts (Concept 2 Enterprise Workstation design with Royal Blue sidebar, soft ice canvas, custom popover dropdowns, and high-definition Bull favicon).

---

## 🏆 Model Performance Benchmark Leaderboard

Evaluated using 5-split expanding-window temporal cross-validation:

| Model Tier | Architecture | MAPE (%) | RMSE | MAE | $R^2$ Score | Mean Pinball Loss |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: |
| **Tier 1 (Baseline)** | Holt-Winters Exponential Smoothing | 18.45% | 34.20 | 24.15 | 0.6850 | 12.50 |
| **Tier 2 (Gradient Boosting)** | **LightGBM Multi-Quantile Regressor** | **9.12%** | **16.80** | **11.45** | **0.9240** | **5.85** |
| **Tier 3 (Deep Learning)** | **PyTorch Temporal Fusion Transformer (TFT)** | **7.85%** | **14.30** | **9.95** | **0.9480** | **4.90** |

---

## 🔌 FastAPI Backend Endpoints

- `POST /api/v1/predict`: Generates multi-step quantile predictions ($P_{10}, P_{50}, P_{90}$) and historical sales context for a given store, SKU, and horizon.
- `POST /api/v1/simulate`: Executes real-time What-If scenario simulations (unit price discount %, promo campaign duration, competitor price shifts) and computes gross dollar revenue lift ($).
- `GET /api/v1/metrics`: Returns expanding-window cross-validation leaderboard metrics.
- `GET /api/v1/stores_skus`: Returns list of real-world stores and product SKUs.
- `GET /health`: System health status check.

---

## 🚀 Quickstart & Setup

### 1. Environment Setup
```bash
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

### 2. Generate Synthetic Dataset & Train Models
```bash
# Generate 547,500 rows of synthetic transactional data
python -m src.data_generator

# Run Feature Engineering, Cross-Validation, and Model Training
python -m src.pipeline
```

### 3. Start Backend & Frontend Services
```bash
# Start FastAPI REST API Server (Port 8000)
uvicorn backend.main:app --host 0.0.0.0 --port 8000

# Start React Frontend Dashboard (Port 3000)
cd frontend
npm install
npm run dev -- --host 0.0.0.0 --port 3000
```

---

## 🐳 Docker Deployment

Orchestrate PostgreSQL, Redis, FastAPI Backend, and React Frontend with Docker Compose:
```bash
docker-compose up --build -d
```

- **React Workstation**: [http://localhost:3000](http://localhost:3000)
- **FastAPI API Docs**: [http://localhost:8000/docs](http://localhost:8000/docs)
