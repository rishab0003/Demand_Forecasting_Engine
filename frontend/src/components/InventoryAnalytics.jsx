import React, { useState } from 'react';
import { PackageCheck, ShieldAlert, Truck } from 'lucide-react';

export default function InventoryAnalytics({ forecastData, selectedStore, selectedSku }) {
  const [leadTimeDays, setLeadTimeDays] = useState(7);
  const [serviceLevel, setServiceLevel] = useState(95);

  if (!forecastData || forecastData.length === 0) return null;

  const dailyVolumes = forecastData.map(f => f.p50);
  const avgDailyDemand = dailyVolumes.reduce((a, b) => a + b, 0) / dailyVolumes.length;
  const stdDailyDemand = Math.sqrt(dailyVolumes.reduce((sq, n) => sq + Math.pow(n - avgDailyDemand, 2), 0) / dailyVolumes.length) || 15.0;

  const zScores = { 90: 1.28, 95: 1.645, 99: 2.326 };
  const Z = zScores[serviceLevel] || 1.645;

  const safetyStock = Math.round(Z * stdDailyDemand * Math.sqrt(leadTimeDays));
  const leadTimeDemand = Math.round(avgDailyDemand * leadTimeDays);
  const reorderPoint = leadTimeDemand + safetyStock;
  const annualDemand = avgDailyDemand * 365;
  const eoq = Math.round(Math.sqrt((2 * annualDemand * 50) / 2.5));

  return (
    <div className="card-clean rounded-3xl p-6 mb-6">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-base font-bold text-[#1A1D36] flex items-center gap-2">
            <PackageCheck className="w-5 h-5 text-[#4348BE]" />
            Inventory & Safety Stock Optimization
          </h2>
          <p className="text-xs text-[#7E84A3] font-medium mt-0.5">
            Automated Reorder Point (ROP) and EOQ batch calculation for {selectedStore} • {selectedSku}
          </p>
        </div>

        {/* Input Controls */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1.5 bg-[#F0F3F9] px-3.5 py-2 rounded-2xl border border-[#E4E9F2] text-xs font-semibold">
            <Truck className="w-3.5 h-3.5 text-[#4348BE]" />
            <span className="text-[#7E84A3]">Lead Time:</span>
            <select
              value={leadTimeDays}
              onChange={(e) => setLeadTimeDays(Number(e.target.value))}
              className="bg-transparent text-[#1A1D36] font-bold focus:outline-none cursor-pointer"
            >
              <option value={3}>3 Days</option>
              <option value={7}>7 Days</option>
              <option value={14}>14 Days</option>
              <option value={30}>30 Days</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 bg-[#F0F3F9] px-3.5 py-2 rounded-2xl border border-[#E4E9F2] text-xs font-semibold">
            <ShieldAlert className="w-3.5 h-3.5 text-emerald-600" />
            <span className="text-[#7E84A3]">Service Target:</span>
            <select
              value={serviceLevel}
              onChange={(e) => setServiceLevel(Number(e.target.value))}
              className="bg-transparent text-[#1A1D36] font-bold focus:outline-none cursor-pointer"
            >
              <option value={90}>90%</option>
              <option value={95}>95%</option>
              <option value={99}>99%</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid Metric Breakdown */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        
        <div className="bg-[#F0F3F9] p-4 rounded-2xl border border-[#E4E9F2]">
          <p className="text-[11px] font-bold text-[#7E84A3] uppercase tracking-wider">Reorder Point (ROP)</p>
          <p className="text-2xl font-extrabold text-[#4348BE] mt-1">{reorderPoint.toLocaleString()} <span className="text-xs font-normal text-[#7E84A3]">units</span></p>
          <p className="text-[11px] text-[#7E84A3] font-medium mt-1">Replenish when stock reaches ROP</p>
        </div>

        <div className="bg-[#F0F3F9] p-4 rounded-2xl border border-[#E4E9F2]">
          <p className="text-[11px] font-bold text-[#7E84A3] uppercase tracking-wider">Safety Stock Buffer</p>
          <p className="text-2xl font-extrabold text-emerald-600 mt-1">+{safetyStock.toLocaleString()} <span className="text-xs font-normal text-[#7E84A3]">units</span></p>
          <p className="text-[11px] text-[#7E84A3] font-medium mt-1">Demand variation buffer (Z={Z})</p>
        </div>

        <div className="bg-[#F0F3F9] p-4 rounded-2xl border border-[#E4E9F2]">
          <p className="text-[11px] font-bold text-[#7E84A3] uppercase tracking-wider">Lead Time Demand</p>
          <p className="text-2xl font-extrabold text-[#5C61E6] mt-1">{leadTimeDemand.toLocaleString()} <span className="text-xs font-normal text-[#7E84A3]">units</span></p>
          <p className="text-[11px] text-[#7E84A3] font-medium mt-1">{leadTimeDays} days replenishment cycle</p>
        </div>

        <div className="bg-[#F0F3F9] p-4 rounded-2xl border border-[#E4E9F2]">
          <p className="text-[11px] font-bold text-[#7E84A3] uppercase tracking-wider">Optimum Batch (EOQ)</p>
          <p className="text-2xl font-extrabold text-[#FF7043] mt-1">{eoq.toLocaleString()} <span className="text-xs font-normal text-[#7E84A3]">units</span></p>
          <p className="text-[11px] text-[#7E84A3] font-medium mt-1">Economic order quantity</p>
        </div>

      </div>

    </div>
  );
}
