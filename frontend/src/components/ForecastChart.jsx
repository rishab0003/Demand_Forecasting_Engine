import React from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip
} from 'recharts';
import { TrendingUp, Download } from 'lucide-react';

export default function ForecastChart({
  forecastData, historicalData,
  storeId, skuId, modelTier,
  showP10, showP50, showP90, showBand
}) {
  const chartData = [
    ...(historicalData || []).map(h => ({
      date: h.date,
      Historical: h.sales_volume,
      p10: null,
      p50: null,
      p90: null,
      band: [null, null]
    })),
    ...(forecastData || []).map(f => ({
      date: f.date,
      Historical: null,
      p10: f.p10,
      p50: f.p50,
      p90: f.p90,
      band: [f.p10, f.p90]
    }))
  ];

  const handleExportCSV = () => {
    if (!forecastData || !forecastData.length) return;
    const headers = "date,p10,p50,p90\n";
    const rows = forecastData.map(f => `${f.date},${f.p10},${f.p50},${f.p90}`).join("\n");
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `forecast_${storeId}_${skuId}.csv`;
    a.click();
  };

  return (
    <div className="card-clean rounded-3xl p-6 mb-6">
      
      {/* Chart Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-[#1A1D36] flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-[#5C61E6]" />
            Demand Forecast & Quantile Uncertainty Bands
          </h2>
          <p className="text-xs text-[#7E84A3] mt-0.5 font-medium">
            {storeId} • {skuId} • Active Model: <span className="text-[#4348BE] font-bold">{modelTier}</span>
          </p>
        </div>

        {/* Export & Legend Action Bar */}
        <div className="flex items-center gap-4">
          <div className="hidden lg:flex items-center gap-4 text-xs font-bold">
            <div className="flex items-center gap-1.5 text-[#5C61E6]">
              <span className="w-3 h-0.5 bg-[#5C61E6] rounded-full"></span>
              <span>Historical Volume</span>
            </div>
            {showP50 && (
              <div className="flex items-center gap-1.5 text-[#FF7043]">
                <span className="w-3 h-0.5 bg-[#FF7043] rounded-full"></span>
                <span>P50 Forecast Median</span>
              </div>
            )}
            {showBand && (
              <div className="flex items-center gap-1.5 text-[#5C61E6]">
                <span className="w-3 h-3 bg-[#5C61E6]/20 rounded border border-[#5C61E6]/40"></span>
                <span>P10–P90 Band</span>
              </div>
            )}
          </div>

          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-4 py-2 rounded-2xl bg-[#4348BE] hover:bg-[#383CB0] text-white text-xs font-bold transition-all shadow-md shadow-[#4348BE]/20"
          >
            <Download className="w-3.5 h-3.5" />
            Export CSV
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-80 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="violetGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#5C61E6" stopOpacity={0.25} />
                <stop offset="95%" stopColor="#5C61E6" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#E4E9F2" vertical={false} />
            <XAxis dataKey="date" stroke="#7E84A3" fontSize={11} tickLine={false} />
            <YAxis stroke="#7E84A3" fontSize={11} tickLine={false} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#FFFFFF',
                borderColor: '#E4E9F2',
                borderRadius: '1rem',
                color: '#1A1D36',
                boxShadow: '0 10px 30px rgba(67, 72, 190, 0.1)',
                fontSize: '12px',
                fontWeight: '600'
              }}
            />
            
            {showBand && (
              <Area
                type="monotone"
                dataKey="band"
                stroke="#5C61E6"
                strokeWidth={1}
                strokeOpacity={0.4}
                fill="url(#violetGrad)"
                name="P10–P90 Confidence Band"
              />
            )}
            
            <Line
              type="monotone"
              dataKey="Historical"
              stroke="#5C61E6"
              strokeWidth={3}
              dot={false}
              name="Historical Sales"
            />
            
            {showP10 && (
              <Line type="monotone" dataKey="p10" stroke="#9FA8DA" strokeWidth={2} strokeDasharray="3 3" dot={false} name="P10 Lower Bound" />
            )}
            
            {showP50 && (
              <Line
                type="monotone"
                dataKey="p50"
                stroke="#FF7043"
                strokeWidth={3}
                strokeDasharray="4 4"
                dot={{ r: 4, fill: '#FF7043' }}
                name="P50 Forecast Median"
              />
            )}

            {showP90 && (
              <Line type="monotone" dataKey="p90" stroke="#26A69A" strokeWidth={2} strokeDasharray="3 3" dot={false} name="P90 Upper Bound" />
            )}

          </ComposedChart>
        </ResponsiveContainer>
      </div>

    </div>
  );
}
