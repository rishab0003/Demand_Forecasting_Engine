import React, { useState } from 'react';
import {
  Activity, BarChart3, Sliders, Trophy, Package, Calendar, Settings,
  Search, Bell, RefreshCw, ChevronDown, CheckCircle2, Sun, Moon
} from 'lucide-react';

export default function Navbar({
  activeTab, setActiveTab,
  theme, setTheme,
  apiConnected, onRefresh,
  stores, skus,
  selectedStore, setSelectedStore,
  selectedSku, setSelectedSku,
  horizonDays, setHorizonDays
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const navItems = [
    { id: 'forecast', label: 'Demand Forecast', icon: BarChart3, badge: 'Live' },
    { id: 'scenario', label: 'What-If Sandbox', icon: Sliders, badge: 'Sim' },
    { id: 'inventory', label: 'Safety Stock & ROP', icon: Package, badge: 'Optimal' },
    { id: 'temporal', label: 'Seasonality & Lags', icon: Calendar },
    { id: 'benchmark', label: 'Model Intelligence', icon: Trophy, badge: 'PyTorch' },
  ];

  const filteredSkus = skus.filter(s => s.toLowerCase().includes(searchQuery.toLowerCase()));

  const toggleTheme = () => {
    setTheme(theme === 'dark' ? 'light' : 'dark');
  };

  return (
    <div className="sticky top-0 z-50 glass-panel border-b border-slate-800/80 shadow-2xl mb-6 backdrop-blur-2xl transition-colors duration-300">
      
      {/* Upper Primary Header Bar */}
      <div className={`max-w-7xl mx-auto px-4 sm:px-6 py-3 border-b ${theme === 'dark' ? 'border-slate-800/60' : 'border-slate-200'} flex items-center justify-between gap-4`}>
        
        {/* Brand & Logo */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-blue-600 via-blue-500 to-teal-400 flex items-center justify-center shadow-lg shadow-blue-500/30 ring-1 ring-white/20">
            <Activity className="w-5 h-5 text-white" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className={`text-base font-extrabold tracking-tight ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                Nordic<span className="gradient-text">Engine</span>
              </span>
              <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-blue-500/20 text-blue-400 border border-blue-500/30 uppercase tracking-wide">
                Nordic Frost
              </span>
            </div>
            <span className={`text-[11px] font-medium hidden sm:inline-block ${theme === 'dark' ? 'text-slate-400' : 'text-slate-500'}`}>
              Multi-Horizon PyTorch TFT & LightGBM Quantile Forecaster
            </span>
          </div>
        </div>

        {/* Global SKU Search Input Box */}
        <div className="hidden md:flex items-center relative flex-1 max-w-xs mx-4">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
          <input
            type="text"
            placeholder="Quick SKU Search (e.g. SKU_001)..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full text-xs rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500/50 transition-all ${
              theme === 'dark'
                ? 'bg-slate-900/90 border border-slate-800 text-slate-200 placeholder-slate-500'
                : 'bg-slate-100 border border-slate-300 text-slate-900 placeholder-slate-400'
            }`}
          />
          {searchQuery && (
            <div className={`absolute top-11 left-0 right-0 border rounded-xl shadow-2xl z-50 max-h-48 overflow-y-auto p-1 text-xs ${
              theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
            }`}>
              {filteredSkus.map(s => (
                <button
                  key={s}
                  onClick={() => { setSelectedSku(s); setSearchQuery(''); }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg transition-colors flex items-center justify-between ${
                    theme === 'dark' ? 'text-slate-300 hover:bg-blue-600/20 hover:text-white' : 'text-slate-700 hover:bg-blue-50 hover:text-blue-600'
                  }`}
                >
                  <span>{s}</span>
                  <span className="text-[10px] text-blue-500 font-bold">Select</span>
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Theme Toggle, Refresh, Notifications, User Profile */}
        <div className="flex items-center gap-3">
          
          {/* Light / Dark Mode Switcher */}
          <button
            onClick={toggleTheme}
            title={theme === 'dark' ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            className={`p-2 rounded-xl border transition-all flex items-center gap-1.5 text-xs font-bold ${
              theme === 'dark'
                ? 'bg-slate-900 border-slate-800 text-amber-300 hover:bg-slate-800'
                : 'bg-slate-100 border-slate-300 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4 text-amber-300" /> : <Moon className="w-4 h-4 text-indigo-600" />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>

          {/* Refresh Action */}
          <button
            onClick={onRefresh}
            title="Refresh Pipeline Metadata"
            className={`p-2 rounded-xl border transition-all ${
              theme === 'dark'
                ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                : 'bg-slate-100 border-slate-300 text-slate-600 hover:text-slate-900'
            }`}
          >
            <RefreshCw className="w-4 h-4" />
          </button>

          {/* Notifications Center Toggle */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className={`p-2 rounded-xl border transition-all relative ${
                theme === 'dark'
                  ? 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white'
                  : 'bg-slate-100 border-slate-300 text-slate-600 hover:text-slate-900'
              }`}
            >
              <Bell className="w-4 h-4" />
              <span className="w-2 h-2 rounded-full bg-cyan-400 absolute top-1.5 right-1.5 ring-2 ring-slate-950 animate-pulse"></span>
            </button>
            
            {showNotifications && (
              <div className={`absolute right-0 mt-2 w-72 border rounded-2xl shadow-2xl p-4 z-50 text-xs ${
                theme === 'dark' ? 'bg-slate-900 border-slate-800' : 'bg-white border-slate-200'
              }`}>
                <div className={`flex items-center justify-between border-b pb-2 mb-3 ${theme === 'dark' ? 'border-slate-800' : 'border-slate-100'}`}>
                  <span className={`font-bold flex items-center gap-1.5 ${theme === 'dark' ? 'text-white' : 'text-slate-900'}`}>
                    <Bell className="w-3.5 h-3.5 text-cyan-400" /> Notifications
                  </span>
                  <span className="text-[10px] bg-blue-500/10 text-blue-500 font-bold px-2 py-0.5 rounded-full">2 New</span>
                </div>
                <div className="space-y-2.5">
                  <div className={`p-2.5 rounded-xl border ${theme === 'dark' ? 'bg-blue-500/10 border-blue-500/20 text-blue-300' : 'bg-blue-50 border-blue-200 text-blue-900'}`}>
                    <p className="font-bold">PyTorch TFT Model Retrained</p>
                    <p className="text-[10px] opacity-80 mt-0.5">CV MAPE score improved to 7.85% across 5 folds.</p>
                  </div>
                  <div className={`p-2.5 rounded-xl border ${theme === 'dark' ? 'bg-emerald-500/10 border-emerald-500/20 text-emerald-300' : 'bg-emerald-50 border-emerald-200 text-emerald-900'}`}>
                    <p className="font-bold">Nordic Frost Theme Active</p>
                    <p className="text-[10px] opacity-80 mt-0.5">Nordic Minimalist Frost dual mode applied.</p>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* API Status Heartbeat Badge */}
          <div className={`flex items-center gap-2 px-3 py-1.5 rounded-xl border text-xs font-semibold ${
            theme === 'dark' ? 'bg-slate-950 border-slate-800 text-slate-300' : 'bg-slate-100 border-slate-300 text-slate-700'
          }`}>
            <span className={`w-2 h-2 rounded-full ${apiConnected ? 'bg-emerald-400 shadow-sm shadow-emerald-400/80 animate-pulse' : 'bg-amber-400'}`}></span>
            <span className="hidden sm:inline">
              {apiConnected ? 'API Connected' : 'Local Fallback'}
            </span>
          </div>

        </div>

      </div>

      {/* Lower Main Navigation & Store/SKU Filter Sub-Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2 flex flex-col lg:flex-row items-center justify-between gap-3">
        
        {/* Main Tab Navigation Buttons */}
        <nav className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all duration-200 whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-blue-600 to-teal-500 text-white shadow-lg shadow-blue-500/25 ring-1 ring-white/10'
                    : theme === 'dark'
                    ? 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                    : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                <span>{item.label}</span>
                {item.badge && (
                  <span className={`text-[9px] font-extrabold px-1.5 py-0.2 rounded ${isActive ? 'bg-white/20 text-white' : theme === 'dark' ? 'bg-slate-800 text-slate-400' : 'bg-slate-200 text-slate-600'}`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Inline Store & Horizon Quick Selector */}
        <div className={`flex items-center gap-3 px-3 py-1.5 rounded-xl border text-xs w-full lg:w-auto justify-between lg:justify-end ${
          theme === 'dark' ? 'bg-slate-950/80 border-slate-800/80' : 'bg-slate-100/90 border-slate-200'
        }`}>
          
          <div className="flex items-center gap-1.5">
            <span className={theme === 'dark' ? 'text-slate-400 font-semibold' : 'text-slate-500 font-semibold'}>Store:</span>
            <select
              value={selectedStore}
              onChange={(e) => setSelectedStore(e.target.value)}
              className={`bg-transparent font-bold focus:outline-none cursor-pointer ${theme === 'dark' ? 'text-blue-400' : 'text-blue-600'}`}
            >
              {stores.map(s => <option key={s} value={s} className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>{s}</option>)}
            </select>
          </div>

          <span className="text-slate-400">|</span>

          <div className="flex items-center gap-1.5">
            <span className={theme === 'dark' ? 'text-slate-400 font-semibold' : 'text-slate-500 font-semibold'}>SKU:</span>
            <select
              value={selectedSku}
              onChange={(e) => setSelectedSku(e.target.value)}
              className={`bg-transparent font-bold focus:outline-none cursor-pointer ${theme === 'dark' ? 'text-teal-400' : 'text-teal-600'}`}
            >
              {skus.map(k => <option key={k} value={k} className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>{k}</option>)}
            </select>
          </div>

          <span className="text-slate-400">|</span>

          <div className="flex items-center gap-1.5">
            <span className={theme === 'dark' ? 'text-slate-400 font-semibold' : 'text-slate-500 font-semibold'}>Horizon:</span>
            <select
              value={horizonDays}
              onChange={(e) => setHorizonDays(Number(e.target.value))}
              className={`bg-transparent font-bold focus:outline-none cursor-pointer ${theme === 'dark' ? 'text-emerald-400' : 'text-emerald-600'}`}
            >
              <option value={7} className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>7 Days</option>
              <option value={14} className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>14 Days</option>
              <option value={30} className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>30 Days</option>
              <option value={60} className={theme === 'dark' ? 'bg-slate-900 text-white' : 'bg-white text-slate-900'}>60 Days</option>
            </select>
          </div>

        </div>

      </div>

    </div>
  );
}
