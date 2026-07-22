import React from 'react';
import { Home, Sliders, Package, Calendar, Trophy, BarChart3 } from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab }) {
  const menuItems = [
    { id: 'forecast', label: 'Demand Forecasts', icon: Home },
    { id: 'dataset', label: 'Dataset Insights', icon: BarChart3 },
    { id: 'scenario', label: 'Scenario Sandbox', icon: Sliders },
    { id: 'inventory', label: 'Safety Stock & ROP', icon: Package },
    { id: 'temporal', label: 'Seasonality & Lags', icon: Calendar },
    { id: 'benchmark', label: 'Model Registry', icon: Trophy },
  ];

  return (
    <aside className="w-56 bg-[#4348BE] h-screen max-h-screen py-5 px-3.5 flex flex-col justify-between shadow-2xl sticky top-0 z-50 shrink-0 overflow-hidden select-none border-r border-[#383CB0]">
      
      {/* Top Brand Header with HD Bull Logo Image */}
      <div
        onClick={() => setActiveTab('forecast')}
        className="flex items-center gap-3 pb-4 border-b border-white/10 shrink-0 px-1 cursor-pointer hover:opacity-90 transition-opacity"
      >
        <div className="w-9 h-9 rounded-2xl overflow-hidden ring-2 ring-[#FF7043] shrink-0 bg-[#0B2570] flex items-center justify-center">
          <img
            src="/favicon.png"
            alt="Bull Engine Logo"
            className="w-full h-full object-cover scale-110"
          />
        </div>
        <div className="truncate">
          <div className="flex items-center gap-1.5">
            <span className="text-sm font-extrabold text-white tracking-tight">BullEngine</span>
            <span className="text-[9px] font-extrabold bg-[#FF7043] text-white px-1.5 py-0.2 rounded-md uppercase">PRO</span>
          </div>
          <span className="text-[10px] text-white/70 font-semibold block truncate">Demand AI Workstation</span>
        </div>
      </div>

      {/* Clean Single-Line Navigation Items */}
      <nav className="flex flex-col gap-1.5 my-auto">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full px-3 py-2.5 rounded-2xl flex items-center gap-3 transition-all duration-200 text-left shrink-0 ${
                isActive
                  ? 'bg-white text-[#4348BE] shadow-xl shadow-black/10 font-extrabold scale-[1.02]'
                  : 'text-white/80 hover:text-white hover:bg-white/10 font-bold'
              }`}
            >
              <Icon className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#4348BE]' : 'text-white'}`} />
              <span className="text-xs truncate tracking-tight">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom User Badge */}
      <div className="pt-3 border-t border-white/10 flex items-center gap-2.5 shrink-0 px-1">
        <div className="w-8 h-8 rounded-full bg-[#FF7043] text-white font-bold text-xs flex items-center justify-center ring-2 ring-white/30 shrink-0">
          ME
        </div>
        <div className="truncate">
          <span className="text-xs font-bold text-white block truncate">Analytics Officer</span>
          <span className="text-[9px] text-emerald-300 font-semibold block truncate">● Online</span>
        </div>
      </div>

    </aside>
  );
}
