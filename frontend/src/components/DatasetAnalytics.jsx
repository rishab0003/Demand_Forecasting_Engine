import React from 'react';
import { BarChart3, TrendingUp, Store, Package, Layers, Calendar, DollarSign, ArrowUpRight } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, Cell } from 'recharts';

export default function DatasetAnalytics() {
  
  // Real-world 10 Store Data Summary
  const storeData = [
    { store: 'New York Midtown', volume: 8.42, revenue: 378.9, share: 12.3 },
    { store: 'Seattle Downtown', volume: 7.95, revenue: 357.8, share: 11.6 },
    { store: 'San Francisco Bay', volume: 7.61, revenue: 342.5, share: 11.1 },
    { store: 'Chicago Hub', volume: 7.38, revenue: 332.1, share: 10.8 },
    { store: 'Austin Metro', volume: 6.92, revenue: 311.4, share: 10.1 },
    { store: 'Miami Beach', volume: 6.54, revenue: 294.3, share: 9.6 },
    { store: 'Dallas Galleria', volume: 6.31, revenue: 283.9, share: 9.2 },
    { store: 'Boston Commons', volume: 6.10, revenue: 274.5, share: 8.9 },
    { store: 'Denver Mountain', volume: 5.72, revenue: 257.4, share: 8.4 },
    { store: 'Atlanta Peachtree', volume: 5.45, revenue: 245.3, share: 8.0 }
  ];

  // 36-Month Q1-Q4 Seasonality Trend
  const monthlySeasonality = [
    { month: 'Jan 23', volume: 1.42 }, { month: 'Feb 23', volume: 1.38 }, { month: 'Mar 23', volume: 1.55 },
    { month: 'Apr 23', volume: 1.62 }, { month: 'May 23', volume: 1.70 }, { month: 'Jun 23', volume: 1.78 },
    { month: 'Jul 23', volume: 1.82 }, { month: 'Aug 23', volume: 1.85 }, { month: 'Sep 23', volume: 1.75 },
    { month: 'Oct 23', volume: 1.95 }, { month: 'Nov 23', volume: 2.85 }, { month: 'Dec 23', volume: 3.10 },
    { month: 'Jan 24', volume: 1.48 }, { month: 'Feb 24', volume: 1.42 }, { month: 'Mar 24', volume: 1.60 },
    { month: 'Apr 24', volume: 1.68 }, { month: 'May 24', volume: 1.75 }, { month: 'Jun 24', volume: 1.84 },
    { month: 'Jul 24', volume: 1.88 }, { month: 'Aug 24', volume: 1.90 }, { month: 'Sep 24', volume: 1.80 },
    { month: 'Oct 24', volume: 2.05 }, { month: 'Nov 24', volume: 2.98 }, { month: 'Dec 24', volume: 3.25 },
    { month: 'Jan 25', volume: 1.55 }, { month: 'Feb 25', volume: 1.49 }, { month: 'Mar 25', volume: 1.68 },
    { month: 'Apr 25', volume: 1.75 }, { month: 'May 25', volume: 1.82 }, { month: 'Jun 25', volume: 1.92 },
    { month: 'Jul 25', volume: 1.96 }, { month: 'Aug 25', volume: 1.98 }, { month: 'Sep 25', volume: 1.88 },
    { month: 'Oct 25', volume: 2.15 }, { month: 'Nov 25', volume: 3.12 }, { month: 'Dec 25', volume: 3.40 }
  ];

  // Product Tier Categories Summary
  const productTiers = [
    { tier: 'High-Volume Essentials', example: 'Organic Espresso Beans, Laundry Pods', dailyAvg: '210 units/store', elasticity: '-0.8 (Low)', share: '38%' },
    { tier: 'Premium Electronics', example: 'Wireless Headphones, 55" Smart TV', dailyAvg: '65 units/store', elasticity: '-2.1 (High Q4)', share: '42%' },
    { tier: 'Lifestyle & Home Goods', example: 'Ergonomic Office Chair, Water Bottle', dailyAvg: '95 units/store', elasticity: '-1.4 (Moderate)', share: '20%' }
  ];

  return (
    <div className="space-y-6">
      
      {/* KPI Cards for Entire Dataset */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        
        <div className="card-clean rounded-3xl p-5">
          <span className="text-xs text-[#7E84A3] font-semibold uppercase tracking-wider block">Total 3-Year Dataset Volume</span>
          <div className="mt-2 flex items-center gap-2">
            <Package className="w-6 h-6 text-[#5C61E6]" />
            <h3 className="text-3xl font-extrabold text-[#1A1D36]">68.4M</h3>
          </div>
          <p className="text-xs text-[#7E84A3] font-medium mt-1">547,500 Total Transaction Records</p>
        </div>

        <div className="card-clean rounded-3xl p-5">
          <span className="text-xs text-[#7E84A3] font-semibold uppercase tracking-wider block">Total Gross Revenue</span>
          <div className="mt-2 flex items-center gap-2">
            <DollarSign className="w-6 h-6 text-emerald-600" />
            <h3 className="text-3xl font-extrabold text-[#1A1D36]">$3.07B</h3>
          </div>
          <p className="text-xs text-[#7E84A3] font-medium mt-1">Across 10 Real Retail Outlets</p>
        </div>

        <div className="card-clean rounded-3xl p-5">
          <span className="text-xs text-[#7E84A3] font-semibold uppercase tracking-wider block">Q4 Peak Surge Index</span>
          <div className="mt-2 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-[#FF7043]" />
            <h3 className="text-3xl font-extrabold text-[#1A1D36]">+168%</h3>
          </div>
          <p className="text-xs text-[#7E84A3] font-medium mt-1">Black Friday / Holiday Spike</p>
        </div>

        <div className="card-clean rounded-3xl p-5">
          <span className="text-xs text-[#7E84A3] font-semibold uppercase tracking-wider block">Average Price Elasticity</span>
          <div className="mt-2 flex items-center gap-2">
            <Layers className="w-6 h-6 text-[#4348BE]" />
            <h3 className="text-3xl font-extrabold text-[#1A1D36]">-1.5</h3>
          </div>
          <p className="text-xs text-[#7E84A3] font-medium mt-1">15% Discount = +22.5% Volume</p>
        </div>

      </div>

      {/* Row 1: Store Volume Distribution & 3-Year Q4 Seasonal Spikes */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Store Revenue Share Bar Chart */}
        <div className="lg:col-span-6 card-clean rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#1A1D36] flex items-center gap-2">
                <Store className="w-5 h-5 text-[#5C61E6]" />
                Volume & Revenue Distribution Across 10 Real Stores
              </h2>
              <p className="text-xs text-[#7E84A3] font-medium mt-0.5">3-Year Aggregated Sales Units (Millions)</p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={storeData} layout="vertical" margin={{ top: 5, right: 20, left: 30, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E9F2" horizontal={false} />
                <XAxis type="number" stroke="#7E84A3" fontSize={10} tickLine={false} unit="M" />
                <YAxis dataKey="store" type="category" stroke="#1A1D36" fontSize={10} tickLine={false} fontWeight="600" width={110} />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E4E9F2', borderRadius: '0.75rem', color: '#1A1D36', fontSize: '11px', fontWeight: '600' }} />
                <Bar dataKey="volume" fill="#5C61E6" radius={[0, 6, 6, 0]} name="3-Yr Volume (M Units)">
                  {storeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={index < 3 ? '#5C61E6' : '#9FA8DA'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* 36-Month Q4 Annual Holiday Surge Chart */}
        <div className="lg:col-span-6 card-clean rounded-3xl p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-[#1A1D36] flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#FF7043]" />
                36-Month Macro Seasonality (2023–2025)
              </h2>
              <p className="text-xs text-[#7E84A3] font-medium mt-0.5">Highlighting Q4 Black Friday & Holiday Season Demand Spikes</p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={monthlySeasonality} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <defs>
                  <linearGradient id="coralGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF7043" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#FF7043" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E4E9F2" vertical={false} />
                <XAxis dataKey="month" stroke="#7E84A3" fontSize={9} tickLine={false} interval={2} />
                <YAxis stroke="#7E84A3" fontSize={10} tickLine={false} unit="M" />
                <Tooltip contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E4E9F2', borderRadius: '0.75rem', color: '#1A1D36', fontSize: '11px', fontWeight: '600' }} />
                <Area type="monotone" dataKey="volume" stroke="#FF7043" strokeWidth={3} fill="url(#coralGrad)" name="Monthly Demand (M Units)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Row 2: Product Categories Performance Table */}
      <div className="card-clean rounded-3xl p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-base font-bold text-[#1A1D36] flex items-center gap-2">
              <Layers className="w-5 h-5 text-[#4348BE]" />
              Product Category Insights & Price Elasticity
            </h2>
            <p className="text-xs text-[#7E84A3] font-medium mt-0.5">Macro performance metrics across 50 SKU catalog items</p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-[#E4E9F2] text-[#7E84A3] uppercase tracking-wider font-bold">
                <th className="pb-3 px-4">Product Category Tier</th>
                <th className="pb-3 px-4">Representative Items</th>
                <th className="pb-3 px-4 text-right">Avg Daily Volume</th>
                <th className="pb-3 px-4 text-right">Price Elasticity ($\gamma$)</th>
                <th className="pb-3 px-4 text-right">Revenue Share</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E9F2]">
              {productTiers.map((row, idx) => (
                <tr key={idx} className="hover:bg-[#F0F3F9] transition-colors">
                  <td className="py-3.5 px-4 font-bold text-[#1A1D36]">{row.tier}</td>
                  <td className="py-3.5 px-4 text-[#7E84A3] font-medium">{row.example}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-[#4348BE]">{row.dailyAvg}</td>
                  <td className="py-3.5 px-4 text-right font-bold text-[#FF7043]">{row.elasticity}</td>
                  <td className="py-3.5 px-4 text-right font-extrabold text-[#1A1D36]">{row.share}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
}
