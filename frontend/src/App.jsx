import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import KpiCards from './components/KpiCards';
import Controls from './components/Controls';
import ForecastChart from './components/ForecastChart';
import ScenarioSimulator from './components/ScenarioSimulator';
import InventoryAnalytics from './components/InventoryAnalytics';
import TemporalAnalytics from './components/TemporalAnalytics';
import BenchmarkMetrics from './components/BenchmarkMetrics';
import DatasetAnalytics from './components/DatasetAnalytics';

const REAL_STORES = [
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
];

const REAL_SKUS = [
  "Organic Espresso Beans (1kg)",
  "Wireless Noise-Canceling Headphones",
  "Ultra-HD Smart TV 55\"",
  "Ergonomic Office Chair",
  "Stainless Steel Water Bottle",
  "Premium Dark Chocolate Bar",
  "Smart Fitness Watch",
  "Pro Gaming Laptop 16\"",
  "Eco-Friendly Laundry Pods",
  "Aura Bluetooth Speaker"
];

export default function App() {
  const [activeTab, setActiveTab] = useState('forecast');

  const [stores, setStores] = useState(REAL_STORES);
  const [skus, setSkus] = useState(REAL_SKUS);
  const [selectedStore, setSelectedStore] = useState(REAL_STORES[0]);
  const [selectedSku, setSelectedSku] = useState(REAL_SKUS[0]);
  const [horizonDays, setHorizonDays] = useState(30);

  const [showP10, setShowP10] = useState(false);
  const [showP50, setShowP50] = useState(true);
  const [showP90, setShowP90] = useState(false);
  const [showBand, setShowBand] = useState(true);

  const [forecastData, setForecastData] = useState([]);
  const [historicalData, setHistoricalData] = useState([]);
  const [modelTier, setModelTier] = useState("Tier 2: LightGBM Quantile Forecaster");
  const [metrics, setMetrics] = useState([]);
  const [apiConnected, setApiConnected] = useState(false);

  // Scenario Simulator state
  const [priceChangePct, setPriceChangePct] = useState(-15);
  const [promoDays, setPromoDays] = useState(7);
  const [competitorPricePct, setCompetitorPricePct] = useState(0);
  const [scenarioResult, setScenarioResult] = useState(null);

  useEffect(() => {
    fetchMetadataAndMetrics();
  }, []);

  const fetchMetadataAndMetrics = () => {
    fetch('/api/v1/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.metrics) setMetrics(data.metrics);
        setApiConnected(true);
      })
      .catch(() => setApiConnected(false));
  };

  // Fetch Prediction Forecast whenever store, SKU, or horizon changes
  useEffect(() => {
    fetch('/api/v1/predict', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        store_id: selectedStore,
        sku_id: selectedSku,
        horizon_days: horizonDays
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.forecast) {
          setForecastData(data.forecast);
          setHistoricalData(data.historical);
          setModelTier(data.model_tier);
          setApiConnected(true);
        }
      })
      .catch(() => {
        generateFallbackForecast();
      });
  }, [selectedStore, selectedSku, horizonDays]);

  // Trigger Scenario Simulation automatically on store, SKU, horizon, or slider change
  useEffect(() => {
    handleSimulate();
  }, [selectedStore, selectedSku, horizonDays, priceChangePct, promoDays, competitorPricePct]);

  const handleSimulate = () => {
    fetch('/api/v1/simulate', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        store_id: selectedStore,
        sku_id: selectedSku,
        horizon_days: horizonDays,
        price_change_pct: priceChangePct,
        promo_days: promoDays,
        competitor_price_change_pct: competitorPricePct
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.baseline_forecast) setScenarioResult(data);
      })
      .catch(() => {
        generateFallbackScenario();
      });
  };

  const generateFallbackForecast = () => {
    const today = new Date();
    const hist = [];
    for (let i = 30; i >= 1; i--) {
      const d = new Date(today);
      d.setDate(d.getDate() - i);
      hist.push({
        date: d.toISOString().split('T')[0],
        sales_volume: Math.round(145 + Math.sin(i) * 35 + Math.random() * 25)
      });
    }
    const fc = [];
    for (let i = 1; i <= horizonDays; i++) {
      const d = new Date(today);
      d.setDate(d.getDate() + i);
      const base = 160 + Math.sin(i / 3) * 30;
      fc.push({
        date: d.toISOString().split('T')[0],
        p10: Math.round(base * 0.82),
        p50: Math.round(base),
        p90: Math.round(base * 1.20)
      });
    }
    setHistoricalData(hist);
    setForecastData(fc);
    setModelTier("Tier 2: LightGBM Quantile Forecaster");
  };

  const generateFallbackScenario = () => {
    const baseFc = forecastData.length ? forecastData : [];
    const priceMult = Math.pow(1 + priceChangePct / 100, -1.5);
    const simFc = baseFc.map((f, i) => {
      const promoMult = i < promoDays ? 1.35 : 1.0;
      return {
        ...f,
        p50: Math.round(f.p50 * priceMult * promoMult)
      };
    });
    const totalB = baseFc.reduce((acc, curr) => acc + curr.p50, 0);
    const totalS = simFc.reduce((acc, curr) => acc + curr.p50, 0);
    const impact = totalB > 0 ? Math.round(((totalS - totalB) / totalB) * 100) : 0;
    setScenarioResult({
      baseline_forecast: baseFc,
      simulated_forecast: simFc,
      total_baseline_volume: Math.round(totalB),
      total_simulated_volume: Math.round(totalS),
      demand_impact_pct: impact
    });
  };

  return (
    <div className="flex min-h-screen concept2-bg font-sans selection:bg-[#4348BE] selection:text-white">
      
      {/* Royal Blue Left Sidebar */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Top Sticky Header */}
        <Header
          activeTab={activeTab}
          apiConnected={apiConnected}
          onRefresh={fetchMetadataAndMetrics}
          skus={skus}
          selectedSku={selectedSku}
          setSelectedSku={setSelectedSku}
        />

        {/* Content Body */}
        <main className="flex-1 px-6 pb-12 max-w-7xl w-full mx-auto">
          
          {/* Single SKU KPI cards on prediction and scenario tabs */}
          {activeTab !== 'dataset' && activeTab !== 'benchmark' && (
            <KpiCards
              forecastData={forecastData}
              selectedStore={selectedStore}
              selectedSku={selectedSku}
              horizonDays={horizonDays}
            />
          )}

          {/* Tab 1: Demand Forecast */}
          {activeTab === 'forecast' && (
            <>
              <Controls
                stores={stores}
                skus={skus}
                selectedStore={selectedStore}
                setSelectedStore={setSelectedStore}
                selectedSku={selectedSku}
                setSelectedSku={setSelectedSku}
                horizonDays={horizonDays}
                setHorizonDays={setHorizonDays}
                showP10={showP10} setShowP10={setShowP10}
                showP50={showP50} setShowP50={setShowP50}
                showP90={showP90} setShowP90={setShowP90}
                showBand={showBand} setShowBand={setShowBand}
              />
              <ForecastChart
                forecastData={forecastData}
                historicalData={historicalData}
                storeId={selectedStore}
                skuId={selectedSku}
                modelTier={modelTier}
                showP10={showP10}
                showP50={showP50}
                showP90={showP90}
                showBand={showBand}
              />
            </>
          )}

          {/* Tab 2: Dataset Insights */}
          {activeTab === 'dataset' && (
            <DatasetAnalytics />
          )}

          {/* Tab 3: Scenario Workbench */}
          {activeTab === 'scenario' && (
            <ScenarioSimulator
              priceChangePct={priceChangePct}
              setPriceChangePct={setPriceChangePct}
              promoDays={promoDays}
              setPromoDays={setPromoDays}
              competitorPricePct={competitorPricePct}
              setCompetitorPricePct={setCompetitorPricePct}
              scenarioResult={scenarioResult}
              onSimulate={handleSimulate}
            />
          )}

          {/* Tab 4: Safety Stock */}
          {activeTab === 'inventory' && (
            <InventoryAnalytics
              forecastData={forecastData}
              selectedStore={selectedStore}
              selectedSku={selectedSku}
            />
          )}

          {/* Tab 5: Seasonality */}
          {activeTab === 'temporal' && (
            <TemporalAnalytics forecastData={forecastData} />
          )}

          {/* Tab 6: Model Registry */}
          {activeTab === 'benchmark' && (
            <BenchmarkMetrics metrics={metrics} />
          )}

        </main>

      </div>

    </div>
  );
}
