import React from 'react';
import { Sliders, Zap, Tag, DollarSign, ArrowUpRight, ArrowDownRight, Sparkles } from 'lucide-react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip } from 'recharts';

export default function ScenarioSimulator({
  priceChangePct, setPriceChangePct,
  promoDays, setPromoDays,
  competitorPricePct, setCompetitorPricePct,
  scenarioResult, onSimulate
}) {
  const impactPct = scenarioResult ? scenarioResult.demand_impact_pct : 0;
  const isPositive = impactPct >= 0;

  // Revenue Impact Math
  const basePriceEst = 45.0;
  const simPriceEst = basePriceEst * (1.0 + priceChangePct / 100.0);
  const totalBaseVol = scenarioResult?.total_baseline_volume || 0;
  const totalSimVol = scenarioResult?.total_simulated_volume || 0;

  const baseRevenue = Math.round(totalBaseVol * basePriceEst);
  const simRevenue = Math.round(totalSimVol * simPriceEst);
  const revLift = simRevenue - baseRevenue;
  const revLiftPct = baseRevenue > 0 ? ((revLift / baseRevenue) * 100).toFixed(1) : 0;

  // Chart data
  const chartData = (scenarioResult?.baseline_forecast || []).map((b, idx) => ({
    date: b.date,
    Baseline: b.p50,
    Simulated: scenarioResult?.simulated_forecast?.[idx]?.p50 || b.p50
  }));

  const applyPreset = (price, promo, comp) => {
    setPriceChangePct(price);
    setPromoDays(promo);
    setCompetitorPricePct(comp);
  };

  return (
    <div className="card-clean rounded-3xl p-6 mb-6">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-[#1A1D36] flex items-center gap-2">
            <Sliders className="w-5 h-5 text-[#5C61E6]" />
            What-If Pricing & Revenue Simulation Sandbox
          </h2>
          <p className="text-xs text-[#7E84A3] font-medium mt-0.5">
            Test price elasticity, promotional uplift, and competitor shifts with live revenue projections
          </p>
        </div>

        {/* Presets */}
        <div className="flex items-center gap-2">
          <span className="text-[10px] font-bold text-[#7E84A3] uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#FF7043]" /> Presets:
          </span>
          <button
            onClick={() => applyPreset(-20, 7, 5)}
            className="px-3 py-1 rounded-xl bg-[#5C61E6]/10 text-[#5C61E6] hover:bg-[#5C61E6]/20 text-[11px] font-bold transition-colors"
          >
            Black Friday (-20%)
          </button>
          <button
            onClick={() => applyPreset(10, 0, 0)}
            className="px-3 py-1 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-100 text-[11px] font-bold transition-colors"
          >
            Price Hike (+10%)
          </button>
          <button
            onClick={() => applyPreset(0, 14, -15)}
            className="px-3 py-1 rounded-xl bg-[#FF7043]/10 text-[#FF7043] hover:bg-[#FF7043]/20 text-[11px] font-bold transition-colors"
          >
            Price War (-15% Comp)
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Sliders Control Panel */}
        <div className="lg:col-span-4 space-y-5 bg-[#F0F3F9] p-5 rounded-3xl border border-[#E4E9F2]">
          
          {/* Price Change Slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-[#1A1D36] flex items-center gap-1.5">
                <DollarSign className="w-4 h-4 text-[#5C61E6]" />
                Unit Price Adjustment
              </label>
              <span className={`text-xs font-extrabold px-2.5 py-0.5 rounded-full ${priceChangePct < 0 ? 'bg-emerald-100 text-emerald-700' : priceChangePct > 0 ? 'bg-rose-100 text-rose-700' : 'bg-[#E4E9F2] text-[#7E84A3]'}`}>
                {priceChangePct > 0 ? `+${priceChangePct}%` : `${priceChangePct}%`} (${simPriceEst.toFixed(2)})
              </span>
            </div>
            <input
              type="range"
              min="-30"
              max="30"
              step="1"
              value={priceChangePct}
              onChange={(e) => setPriceChangePct(Number(e.target.value))}
              className="w-full h-2 bg-[#E4E9F2] rounded-lg appearance-none cursor-pointer accent-[#5C61E6]"
            />
          </div>

          {/* Promo Days Slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-[#1A1D36] flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-[#FF7043]" />
                Promo Duration
              </label>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#FF7043]/15 text-[#FF7043]">
                {promoDays} Days
              </span>
            </div>
            <input
              type="range"
              min="0"
              max="30"
              step="1"
              value={promoDays}
              onChange={(e) => setPromoDays(Number(e.target.value))}
              className="w-full h-2 bg-[#E4E9F2] rounded-lg appearance-none cursor-pointer accent-[#FF7043]"
            />
          </div>

          {/* Competitor Price Shift Slider */}
          <div>
            <div className="flex justify-between items-center mb-2">
              <label className="text-xs font-bold text-[#1A1D36] flex items-center gap-1.5">
                <Zap className="w-4 h-4 text-[#4348BE]" />
                Competitor Price Shift
              </label>
              <span className="text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#4348BE]/15 text-[#4348BE]">
                {competitorPricePct > 0 ? `+${competitorPricePct}%` : `${competitorPricePct}%`}
              </span>
            </div>
            <input
              type="range"
              min="-20"
              max="20"
              step="1"
              value={competitorPricePct}
              onChange={(e) => setCompetitorPricePct(Number(e.target.value))}
              className="w-full h-2 bg-[#E4E9F2] rounded-lg appearance-none cursor-pointer accent-[#4348BE]"
            />
          </div>

          <button
            onClick={onSimulate}
            className="w-full py-3 bg-[#4348BE] hover:bg-[#383CB0] text-white text-xs font-bold rounded-2xl shadow-lg shadow-[#4348BE]/20 transition-all flex items-center justify-center gap-2"
          >
            <Zap className="w-4 h-4 text-white" />
            Recalculate Scenario Model
          </button>

        </div>

        {/* Output Stats & Chart */}
        <div className="lg:col-span-8 flex flex-col justify-between">
          
          <div className="grid grid-cols-4 gap-3 mb-4">
            <div className="bg-[#F0F3F9] p-3.5 rounded-2xl border border-[#E4E9F2]">
              <p className="text-[10px] font-bold text-[#7E84A3] uppercase tracking-wider">Baseline Volume</p>
              <p className="text-lg font-extrabold text-[#1A1D36] mt-1">{totalBaseVol.toLocaleString()} <span className="text-[10px] font-normal text-[#7E84A3]">units</span></p>
            </div>

            <div className="bg-[#F0F3F9] p-3.5 rounded-2xl border border-[#E4E9F2]">
              <p className="text-[10px] font-bold text-[#7E84A3] uppercase tracking-wider">Simulated Volume</p>
              <p className="text-lg font-extrabold text-[#5C61E6] mt-1">{totalSimVol.toLocaleString()} <span className="text-[10px] font-normal text-[#7E84A3]">units</span></p>
            </div>

            <div className={`p-3.5 rounded-2xl border ${isPositive ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'}`}>
              <p className="text-[10px] font-bold text-[#7E84A3] uppercase tracking-wider">Demand Shift</p>
              <p className={`text-lg font-extrabold mt-1 flex items-center gap-1 ${isPositive ? 'text-emerald-700' : 'text-rose-700'}`}>
                {isPositive ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                {isPositive ? `+${impactPct}%` : `${impactPct}%`}
              </p>
            </div>

            <div className="bg-[#F0F3F9] p-3.5 rounded-2xl border border-[#E4E9F2]">
              <p className="text-[10px] font-bold text-[#7E84A3] uppercase tracking-wider">Est Gross Revenue</p>
              <p className="text-lg font-extrabold text-[#1A1D36] mt-1">
                ${(simRevenue / 1000).toFixed(1)}k <span className="text-[10px] font-normal text-[#7E84A3]">({revLift >= 0 ? '+' : ''}{revLiftPct}%)</span>
              </p>
            </div>
          </div>

          <div className="h-60 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 5, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E9F2" vertical={false} />
                <XAxis dataKey="date" stroke="#7E84A3" fontSize={10} tickLine={false} />
                <YAxis stroke="#7E84A3" fontSize={10} tickLine={false} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E4E9F2', borderRadius: '1rem', color: '#1A1D36', fontSize: '11px', fontWeight: '600' }} />
                <Line type="monotone" dataKey="Baseline" stroke="#5C61E6" strokeWidth={2.5} dot={false} name="Baseline Forecast" />
                <Line type="monotone" dataKey="Simulated" stroke="#FF7043" strokeWidth={3} strokeDasharray="3 3" dot={{ r: 4, fill: '#FF7043' }} name="Simulated Scenario" />
              </LineChart>
            </ResponsiveContainer>
          </div>

        </div>

      </div>

    </div>
  );
}
