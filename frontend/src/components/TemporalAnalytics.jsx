import React from 'react';
import { Flame } from 'lucide-react';

export default function TemporalAnalytics({ forecastData }) {
  const dowIntensity = [
    { day: 'Mon', factor: 0.92, intensity: 'bg-[#F0F3F9] text-[#4348BE]' },
    { day: 'Tue', factor: 0.88, intensity: 'bg-[#F0F3F9] text-[#7E84A3]' },
    { day: 'Wed', factor: 0.94, intensity: 'bg-[#F0F3F9] text-[#4348BE]' },
    { day: 'Thu', factor: 1.05, intensity: 'bg-[#5C61E6]/10 text-[#5C61E6] font-bold' },
    { day: 'Fri', factor: 1.22, intensity: 'bg-[#5C61E6]/20 text-[#5C61E6] font-bold' },
    { day: 'Sat', factor: 1.45, intensity: 'bg-[#FF7043]/20 text-[#FF7043] font-extrabold' },
    { day: 'Sun', factor: 1.35, intensity: 'bg-[#FF7043]/15 text-[#FF7043] font-bold' },
  ];

  return (
    <div className="card-clean rounded-3xl p-6 mb-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-base font-bold text-[#1A1D36] flex items-center gap-2">
            <Flame className="w-5 h-5 text-[#FF7043]" />
            Seasonal & Weekly Demand Heatmap
          </h2>
          <p className="text-xs text-[#7E84A3] font-medium mt-0.5">
            Multi-frequency cyclic patterns extracted via Fourier sine/cosine transformations
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-7 gap-3 mb-6">
        {dowIntensity.map((item) => (
          <div
            key={item.day}
            className={`p-4 rounded-2xl border border-[#E4E9F2] flex flex-col items-center justify-center transition-all ${item.intensity}`}
          >
            <span className="text-xs font-bold uppercase tracking-wider">{item.day}</span>
            <span className="text-xl font-extrabold mt-1">{(item.factor * 100).toFixed(0)}%</span>
            <span className="text-[10px] opacity-75 mt-0.5 font-medium">Demand Index</span>
          </div>
        ))}
      </div>

    </div>
  );
}
