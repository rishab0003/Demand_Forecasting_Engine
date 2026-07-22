import React from 'react';
import { Store, Package, Calendar, Eye } from 'lucide-react';
import CustomSelect from './CustomSelect';

export default function Controls({
  stores, skus,
  selectedStore, setSelectedStore,
  selectedSku, setSelectedSku,
  horizonDays, setHorizonDays,
  showP10, setShowP10,
  showP50, setShowP50,
  showP90, setShowP90,
  showBand, setShowBand
}) {
  const horizonOptions = ["7 Days", "14 Days", "30 Days", "60 Days"];
  const currentHorizonLabel = `${horizonDays} Days`;

  const handleHorizonChange = (label) => {
    const num = parseInt(label, 10);
    if (!isNaN(num)) setHorizonDays(num);
  };

  return (
    <div className="card-clean rounded-3xl p-5 mb-6">
      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-end">
        
        {/* Store Location */}
        <div className="md:col-span-4">
          <label className="text-xs font-bold text-[#7E84A3] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-[#4348BE]" />
            Store Location
          </label>
          <CustomSelect
            options={stores}
            value={selectedStore}
            onChange={setSelectedStore}
            icon={Store}
          />
        </div>

        {/* Product SKU */}
        <div className="md:col-span-5">
          <label className="text-xs font-bold text-[#7E84A3] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Package className="w-3.5 h-3.5 text-[#5C61E6]" />
            Product SKU
          </label>
          <CustomSelect
            options={skus}
            value={selectedSku}
            onChange={setSelectedSku}
            icon={Package}
          />
        </div>

        {/* Horizon */}
        <div className="md:col-span-3">
          <label className="text-xs font-bold text-[#7E84A3] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <Calendar className="w-3.5 h-3.5 text-[#FF7043]" />
            Horizon Window
          </label>
          <CustomSelect
            options={horizonOptions}
            value={currentHorizonLabel}
            onChange={handleHorizonChange}
            icon={Calendar}
          />
        </div>

      </div>

      {/* Series Toggles Bar */}
      <div className="mt-4 pt-4 border-t border-[#E4E9F2] flex items-center justify-between flex-wrap gap-3">
        <span className="text-xs font-bold text-[#7E84A3] uppercase tracking-wider flex items-center gap-1.5">
          <Eye className="w-3.5 h-3.5 text-[#4348BE]" />
          Quantile Series Visibility
        </span>
        <div className="flex items-center gap-2 text-xs font-bold">
          <button
            onClick={() => setShowP10(!showP10)}
            className={`px-3 py-1.5 rounded-xl transition-all ${showP10 ? 'bg-[#4348BE] text-white shadow-md' : 'bg-[#F0F3F9] text-[#7E84A3] hover:text-[#1A1D36]'}`}
          >
            P10 (Lower Bound)
          </button>
          <button
            onClick={() => setShowP50(!showP50)}
            className={`px-3 py-1.5 rounded-xl transition-all ${showP50 ? 'bg-[#5C61E6] text-white shadow-md' : 'bg-[#F0F3F9] text-[#7E84A3] hover:text-[#1A1D36]'}`}
          >
            P50 (Median)
          </button>
          <button
            onClick={() => setShowP90(!showP90)}
            className={`px-3 py-1.5 rounded-xl transition-all ${showP90 ? 'bg-[#FF7043] text-white shadow-md' : 'bg-[#F0F3F9] text-[#7E84A3] hover:text-[#1A1D36]'}`}
          >
            P90 (Upper Bound)
          </button>
          <button
            onClick={() => setShowBand(!showBand)}
            className={`px-3 py-1.5 rounded-xl transition-all ${showBand ? 'bg-indigo-900 text-white shadow-md' : 'bg-[#F0F3F9] text-[#7E84A3] hover:text-[#1A1D36]'}`}
          >
            P10–P90 Band
          </button>
        </div>
      </div>

    </div>
  );
}
