import React, { useState } from 'react';
import { SalesSummary } from '../types';
import {
  DollarSign,
  TrendingUp,
  ShoppingBag,
  Percent,
  Sparkles,
  Award,
  Clock,
  ArrowUpRight,
  PieChart,
  RefreshCw,
} from 'lucide-react';
import { motion } from 'motion/react';

interface SalesAnalyticsProps {
  sales: SalesSummary;
}

export const SalesAnalytics: React.FC<SalesAnalyticsProps> = ({ sales }) => {
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  const grossProfit = sales.todayRevenue * (1 - sales.cogsPercentage / 100);

  const handleAskProfitOptimization = async () => {
    setLoadingAi(true);
    try {
      const prompt = `As a coffee shop CFO and unit economics consultant, analyze today's performance:
Today Revenue: $${sales.todayRevenue}
Total Orders: ${sales.ordersCount}
Average Ticket: $${sales.averageTicket}
COGS: ${sales.cogsPercentage}%
Top Selling Products: ${JSON.stringify(sales.topSellers)}
Hourly Rush breakdown: ${JSON.stringify(sales.hourlyRush)}

Provide a sharp 3-point operational profit optimization plan:
1. Product mix upselling strategy to increase average ticket from $${sales.averageTicket} to $12.50+
2. Peak hour bottleneck reduction for 8am-10am rush
3. Dairy vs Plant milk cost-saving insight`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt }),
      });
      const data = await res.json();
      if (data.text) {
        setAiAnalysis(data.text);
      }
    } catch (e) {
      console.error(e);
      setAiAnalysis('Failed to generate sales optimization analysis.');
    } finally {
      setLoadingAi(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-stone-900 border border-stone-800 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <DollarSign className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-100">Coffee Shop Sales & Unit Economics</h2>
            <p className="text-xs text-stone-400">
              Live shift revenue, average ticket, COGS percentage, and AI margin optimization
            </p>
          </div>
        </div>

        <button
          id="ai-profit-optimizer-btn"
          onClick={handleAskProfitOptimization}
          disabled={loadingAi}
          className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700 hover:border-amber-500/40 rounded-lg text-xs font-semibold transition-all shadow-sm flex-shrink-0"
        >
          {loadingAi ? (
            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          )}
          <span>AI Margin & Rush Advisor</span>
        </button>
      </div>

      {/* KPI 4-Card Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Today's Gross Sales</span>
            <DollarSign className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-stone-100">
              ${sales.todayRevenue.toFixed(2)}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-emerald-400 mt-1">
              <TrendingUp className="w-3 h-3" />
              <span>+14.2% vs yesterday</span>
            </div>
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Tickets / Orders</span>
            <ShoppingBag className="w-4 h-4 text-amber-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-stone-100">{sales.ordersCount}</span>
            <div className="flex items-center gap-1 text-[11px] text-stone-400 mt-1">
              <span>Avg 28 orders/hour</span>
            </div>
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Average Ticket Size</span>
            <ArrowUpRight className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-stone-100">
              ${sales.averageTicket.toFixed(2)}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-cyan-400 mt-1">
              <span>Target: $12.00</span>
            </div>
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-stone-900 border border-stone-800 rounded-xl p-4 shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between text-stone-400 text-xs">
            <span>Est. Gross Profit</span>
            <Percent className="w-4 h-4 text-purple-400" />
          </div>
          <div className="mt-2">
            <span className="text-2xl font-black text-emerald-400">
              ${grossProfit.toFixed(2)}
            </span>
            <div className="flex items-center gap-1 text-[11px] text-stone-400 mt-1">
              <span>COGS: {sales.cogsPercentage}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* AI Advisory Response */}
      {aiAnalysis && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-950/40 border border-amber-700/50 rounded-xl p-4 text-xs text-amber-100 space-y-2"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <Sparkles className="w-4 h-4" />
              <span>AI Revenue & Shift Optimization Plan</span>
            </div>
            <button
              onClick={() => setAiAnalysis(null)}
              className="text-stone-400 hover:text-stone-200 text-xs"
            >
              Dismiss
            </button>
          </div>
          <div className="whitespace-pre-line text-stone-200 leading-relaxed pl-6">
            {aiAnalysis}
          </div>
        </motion.div>
      )}

      {/* 2-Column: Hourly Rush Distribution & Top Sellers */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Hourly Rush Chart */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-stone-100">Morning & Midday Rush Velocity</h3>
            </div>
            <span className="text-[11px] text-stone-400">Peak: 9:00 AM</span>
          </div>

          <div className="space-y-3 pt-2">
            {sales.hourlyRush.map((item, idx) => {
              const maxRevenue = Math.max(...sales.hourlyRush.map((r) => r.revenue));
              const percent = (item.revenue / maxRevenue) * 100;
              return (
                <div key={idx} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-stone-300">{item.hour}</span>
                    <span className="text-stone-400 font-mono">
                      {item.orders} orders • <strong className="text-amber-400">${item.revenue.toFixed(2)}</strong>
                    </span>
                  </div>
                  <div className="w-full h-3 bg-stone-950 rounded-full overflow-hidden border border-stone-800">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${percent}%` }}
                      transition={{ duration: 0.6, delay: idx * 0.1 }}
                      className={`h-full rounded-full ${
                        percent > 80
                          ? 'bg-gradient-to-r from-amber-600 to-amber-400'
                          : 'bg-gradient-to-r from-stone-600 to-stone-400'
                      }`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Top Product Leaderboard */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b border-stone-800 pb-3">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-amber-500" />
              <h3 className="text-sm font-bold text-stone-100">Top Revenue-Generating Menu Items</h3>
            </div>
            <span className="text-[11px] text-stone-400">Today's Product Mix</span>
          </div>

          <div className="space-y-2.5 pt-1">
            {sales.topSellers.map((item, idx) => (
              <div
                key={idx}
                className="flex items-center justify-between bg-stone-950/70 border border-stone-800 p-3 rounded-xl text-xs hover:border-stone-700 transition-all"
              >
                <div className="flex items-center gap-3">
                  <span
                    className={`w-6 h-6 rounded-full flex items-center justify-center font-bold text-xs ${
                      idx === 0
                        ? 'bg-amber-500 text-stone-950'
                        : idx === 1
                        ? 'bg-stone-700 text-stone-200'
                        : idx === 2
                        ? 'bg-amber-900 text-amber-200'
                        : 'bg-stone-800 text-stone-400'
                    }`}
                  >
                    #{idx + 1}
                  </span>
                  <div>
                    <span className="font-bold text-stone-200 block">{item.name}</span>
                    <span className="text-[11px] text-stone-500">{item.count} units sold</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="font-bold text-emerald-400 block">${item.revenue.toFixed(2)}</span>
                  <span className="text-[10px] text-stone-500">
                    {((item.revenue / sales.todayRevenue) * 100).toFixed(1)}% of total
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
