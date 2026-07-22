import React, { useState, useRef, useEffect } from 'react';
import { Search, RefreshCw, ChevronRight, Check } from 'lucide-react';

export default function Header({
  activeTab, apiConnected, onRefresh,
  skus, selectedSku, setSelectedSku
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const searchRef = useRef(null);

  const tabTitles = {
    forecast: 'Demand Forecasts & Quantile Intervals',
    dataset: 'Full Dataset Macro Visualizations & Insights',
    scenario: 'Scenario Workbench & Pricing Elasticity',
    inventory: 'Safety Stock & Reorder Optimization',
    temporal: 'Seasonality & Lags Heatmap',
    benchmark: 'Model Registry & Benchmark Leaderboard'
  };

  // Close search popover when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (searchRef.current && !searchRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const filteredSkus = skus.filter(s =>
    s.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const handleSelectSku = (sku) => {
    setSelectedSku(sku);
    setSearchQuery('');
    setIsOpen(false);
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (filteredSkus.length > 0) {
      handleSelectSku(filteredSkus[0]);
    }
  };

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-[#E4E9F2] px-6 py-4 mb-6 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
        
        {/* Breadcrumb Navigation Trail */}
        <div>
          <div className="flex items-center gap-1.5 text-xs text-[#7E84A3] font-medium mb-1">
            <span>Demand Engine</span>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-[#4348BE] font-bold">Analytics Workstation</span>
          </div>
          <h1 className="text-xl font-bold text-[#1A1D36] tracking-tight">
            {tabTitles[activeTab] || 'Demand Engine Workstation'}
          </h1>
        </div>

        {/* Search Bar & Actions */}
        <div className="flex items-center gap-4 w-full md:w-auto">
          
          {/* Interactive Search Box with Auto-Complete Dropdown */}
          <div className="relative flex-1 md:w-80" ref={searchRef}>
            <form onSubmit={handleSearchSubmit} className="relative">
              <input
                type="text"
                placeholder={selectedSku || "Search product SKU..."}
                value={searchQuery}
                onFocus={() => setIsOpen(true)}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setIsOpen(true);
                }}
                className="w-full bg-[#F0F3F9] border border-[#E4E9F2] text-[#1A1D36] placeholder-[#7E84A3] text-xs font-semibold rounded-2xl pl-4 pr-10 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#4348BE]/30 transition-all"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 w-8 bg-[#4348BE] hover:bg-[#383CB0] text-white rounded-xl flex items-center justify-center transition-colors"
              >
                <Search className="w-3.5 h-3.5" />
              </button>
            </form>

            {/* Auto-Complete Floating Results Popover */}
            {isOpen && (
              <div className="absolute top-12 left-0 right-0 bg-white border border-[#E4E9F2] rounded-2xl shadow-2xl z-50 max-h-64 overflow-y-auto p-1.5 space-y-1 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-1 text-[10px] font-extrabold text-[#7E84A3] uppercase tracking-wider border-b border-[#E4E9F2]">
                  {searchQuery ? `Matching Products (${filteredSkus.length})` : 'All Products Catalog'}
                </div>

                {filteredSkus.length > 0 ? (
                  filteredSkus.map((sku) => {
                    const isSelected = sku === selectedSku;
                    return (
                      <div
                        key={sku}
                        onClick={() => handleSelectSku(sku)}
                        className={`px-3 py-2 rounded-xl text-xs font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                          isSelected
                            ? 'bg-[#4348BE] text-white font-bold'
                            : 'text-[#1A1D36] hover:bg-[#F0F3F9] hover:text-[#4348BE]'
                        }`}
                      >
                        <span className="truncate">{sku}</span>
                        {isSelected && <Check className="w-3.5 h-3.5 text-white shrink-0 ml-2" />}
                      </div>
                    );
                  })
                ) : (
                  <div className="px-3 py-3 text-xs text-[#7E84A3] text-center font-medium">
                    No matching product SKU found.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Refresh Button */}
          <button
            onClick={onRefresh}
            title="Refresh Data"
            className="p-2.5 rounded-2xl bg-[#F0F3F9] hover:bg-[#E4E9F2] text-[#4348BE] transition-colors shrink-0"
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Status Badge */}
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-[#F0F3F9] text-xs font-bold text-[#1A1D36] shrink-0">
            <span className={`w-2.5 h-2.5 rounded-full ${apiConnected ? 'bg-emerald-500 animate-pulse' : 'bg-amber-500'}`}></span>
            <span>{apiConnected ? 'API Connected' : 'Local Fallback'}</span>
          </div>

        </div>

      </div>
    </header>
  );
}
