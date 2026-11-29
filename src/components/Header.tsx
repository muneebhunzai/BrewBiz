import React from 'react';
import { Coffee, Mic, MicOff, Volume2, Sparkles, Clock, DollarSign, ShoppingBag, Radio } from 'lucide-react';
import { Order } from '../types';

interface HeaderProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  orders: Order[];
  todayRevenue: number;
  liveVoiceState: {
    isConnected: boolean;
    isListening: boolean;
    isSpeaking: boolean;
    isConnecting: boolean;
  };
  onToggleVoice: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  orders,
  todayRevenue,
  liveVoiceState,
  onToggleVoice,
}) => {
  const activeOrdersCount = orders.filter(
    (o) => o.status === 'pending' || o.status === 'brewing'
  ).length;

  const tabs = [
    { id: 'kds', label: 'Barista KDS & Orders', icon: ShoppingBag, badge: activeOrdersCount > 0 ? activeOrdersCount : undefined },
    { id: 'voice', label: 'Live Voice Copilot', icon: Radio, highlight: liveVoiceState.isConnected },
    { id: 'inventory', label: 'Bean Cellar & Stock', icon: Coffee },
    { id: 'dialin', label: 'Dial-In & Recipes', icon: Clock },
    { id: 'seasonal', label: 'Seasonal Crafter', icon: Sparkles },
    { id: 'analytics', label: 'Sales & Margins', icon: DollarSign },
  ];

  return (
    <header className="bg-stone-900 text-stone-100 border-b border-stone-800 sticky top-0 z-30 shadow-md">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Top brand row */}
        <div className="flex flex-wrap items-center justify-between py-3 gap-3">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-amber-600 to-amber-800 flex items-center justify-center shadow-inner border border-amber-500/30">
              <Coffee className="w-5 h-5 text-amber-100" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-amber-50">
                  Aroma & Roast <span className="text-amber-400 font-normal text-sm">| Owner & Barista OS</span>
                </h1>
                <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-amber-950/80 text-amber-300 border border-amber-700/50">
                  Specialty Craft
                </span>
              </div>
              <p className="text-xs text-stone-400">
                Roastery & Espresso Bar • Real-Time Voice Operations
              </p>
            </div>
          </div>

          {/* Real-time stats & Voice action */}
          <div className="flex items-center gap-3 flex-wrap">
            {/* Quick Metrics */}
            <div className="hidden md:flex items-center gap-4 bg-stone-800/80 border border-stone-700/60 rounded-lg px-3 py-1.5 text-xs text-stone-300">
              <div className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-stone-400">Rush Status:</span>
                <span className="font-semibold text-stone-100">Morning Peak</span>
              </div>
              <div className="h-3 w-px bg-stone-700" />
              <div>
                <span className="text-stone-400">Today: </span>
                <span className="font-semibold text-emerald-400">${todayRevenue.toFixed(2)}</span>
              </div>
              <div className="h-3 w-px bg-stone-700" />
              <div>
                <span className="text-stone-400">Active Queue: </span>
                <span className="font-semibold text-amber-400">{activeOrdersCount} drinks</span>
              </div>
            </div>

            {/* Live Voice Button */}
            <button
              id="header-live-voice-toggle"
              onClick={onToggleVoice}
              disabled={liveVoiceState.isConnecting}
              className={`flex items-center gap-2 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-200 shadow-sm border ${
                liveVoiceState.isConnected
                  ? 'bg-amber-500 hover:bg-amber-400 text-stone-950 border-amber-400 animate-pulse'
                  : 'bg-stone-800 hover:bg-stone-700 text-stone-200 border-stone-700 hover:border-amber-500/50'
              }`}
              title="Hands-free voice assistant powered by Gemini Live API"
            >
              {liveVoiceState.isConnecting ? (
                <>
                  <span className="w-3 h-3 border-2 border-stone-400 border-t-amber-400 rounded-full animate-spin" />
                  <span>Connecting...</span>
                </>
              ) : liveVoiceState.isConnected ? (
                <>
                  <span className="relative flex h-2.5 w-2.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
                  </span>
                  <Radio className="w-3.5 h-3.5" />
                  <span>Live Voice Active</span>
                </>
              ) : (
                <>
                  <Mic className="w-3.5 h-3.5 text-amber-400" />
                  <span>Start Voice Copilot</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex space-x-1 overflow-x-auto no-scrollbar pt-1 pb-2">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium whitespace-nowrap transition-all duration-150 ${
                  isActive
                    ? 'bg-amber-700 text-amber-50 shadow-sm border border-amber-600'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/80 border border-transparent'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-amber-200' : 'text-stone-400'}`} />
                <span>{tab.label}</span>
                {tab.badge !== undefined && (
                  <span
                    className={`ml-1 px-1.5 py-0.2 rounded-full text-[10px] font-bold ${
                      isActive ? 'bg-amber-900 text-amber-200' : 'bg-amber-600 text-stone-900'
                    }`}
                  >
                    {tab.badge}
                  </span>
                )}
                {tab.highlight && !isActive && (
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                )}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
