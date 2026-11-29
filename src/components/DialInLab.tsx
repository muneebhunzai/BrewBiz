import React, { useState, useEffect, useRef } from 'react';
import { DialInRecipe, CoffeeBean } from '../types';
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Sparkles,
  Sliders,
  Check,
  Plus,
  Flame,
  Droplets,
  HelpCircle,
  Volume2,
} from 'lucide-react';
import { motion } from 'motion/react';

interface DialInLabProps {
  recipes: DialInRecipe[];
  beans: CoffeeBean[];
  onAddRecipe: (newRecipe: DialInRecipe) => void;
}

export const DialInLab: React.FC<DialInLabProps> = ({ recipes, beans, onAddRecipe }) => {
  // Extraction stopwatch
  const [seconds, setSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const timerRef = useRef<any>(null);

  // Calculator states
  const [selectedMethod, setSelectedMethod] = useState<'Espresso' | 'V60' | 'Pourover Chemex' | 'Aeropress'>('Espresso');
  const [dose, setDose] = useState<number>(18.5);
  const [ratioMultiplier, setRatioMultiplier] = useState<number>(2.05);
  const [waterTemp, setWaterTemp] = useState<number>(93.5);
  const [grindSize, setGrindSize] = useState('Mythos 2.35');
  const [selectedBeanId, setSelectedBeanId] = useState(beans[0]?.id || '');
  const [tastingNotes, setTastingNotes] = useState('Rich cocoa, caramel sweetness, velvet crema');
  const [notes, setNotes] = useState('Optimal balance. 9 bar peak pressure with 4s pre-infusion.');

  // AI Diagnostic State
  const [diagnosticIssue, setDiagnosticIssue] = useState('');
  const [aiAdvice, setAiAdvice] = useState<string | null>(null);
  const [loadingAdvice, setLoadingAdvice] = useState(false);

  useEffect(() => {
    if (isRunning) {
      timerRef.current = setInterval(() => {
        setSeconds((prev) => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }
    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isRunning]);

  const calculatedYield = (dose * ratioMultiplier).toFixed(1);

  const handleStartStop = () => {
    setIsRunning(!isRunning);
  };

  const handleReset = () => {
    setIsRunning(false);
    setSeconds(0);
  };

  const handleSaveRecipe = () => {
    const selectedBean = beans.find((b) => b.id === selectedBeanId);
    const newRecipe: DialInRecipe = {
      id: `rec-${Date.now()}`,
      coffeeBeanId: selectedBeanId,
      coffeeName: selectedBean ? selectedBean.name : 'Single Origin Special',
      method: selectedMethod,
      doseGrams: dose,
      yieldGrams: Number(calculatedYield),
      timeSeconds: seconds > 0 ? seconds : selectedMethod === 'Espresso' ? 27 : 210,
      waterTempCelsius: waterTemp,
      grindSize,
      ratio: `1:${ratioMultiplier}`,
      flavorProfile: tastingNotes.split(',').map((s) => s.trim()).filter(Boolean),
      dialedInBy: 'Head Barista',
      updatedAt: 'Just now',
      notes,
    };

    onAddRecipe(newRecipe);
    alert('Dial-in parameters logged to Barista Recipe Book!');
  };

  const handleAskAiDiagnosis = async () => {
    if (!diagnosticIssue.trim()) return;
    setLoadingAdvice(true);
    try {
      const selectedBean = beans.find((b) => b.id === selectedBeanId);
      const prompt = `You are a World Barista Championship judge and sensory extraction master.
The barista is dialing in the following coffee:
Coffee: ${selectedBean?.name || 'House Espresso'} (${selectedBean?.process || 'Washed'} process)
Method: ${selectedMethod}
Dose: ${dose}g
Target Yield: ${calculatedYield}g (Ratio 1:${ratioMultiplier})
Water Temp: ${waterTemp}°C
Grind: ${grindSize}
Current Recorded Extraction Time: ${seconds > 0 ? `${seconds}s` : 'Standard'}
Reported Issue: "${diagnosticIssue}"

Provide precise diagnostic instructions in 3 concise bullet points:
1. Exact Grind Size correction (finer / coarser by how many notches/clicks)
2. Water Temperature & Distribution guidance
3. Sensory target expected after adjustment`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt }),
      });
      const data = await res.json();
      if (data.text) {
        setAiAdvice(data.text);
      }
    } catch (err) {
      console.error(err);
      setAiAdvice('Failed to obtain diagnostic feedback.');
    } finally {
      setLoadingAdvice(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-stone-900 border border-stone-800 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-100">Barista Dial-In & Extraction Lab</h2>
            <p className="text-xs text-stone-400">
              Live brew ratio calculator, extraction flow stopwatch & sensory troubleshooting
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Live Extraction Stopwatch */}
          <div className="flex items-center gap-2 bg-stone-950 border border-stone-800 px-3.5 py-1.5 rounded-xl shadow-inner">
            <Clock className={`w-4 h-4 ${isRunning ? 'text-amber-400 animate-spin' : 'text-stone-400'}`} />
            <span className="text-sm font-mono font-bold text-amber-400 min-w-[52px]">
              {String(Math.floor(seconds / 60)).padStart(2, '0')}:
              {String(seconds % 60).padStart(2, '0')}s
            </span>
            <button
              onClick={handleStartStop}
              className={`p-1.5 rounded-lg text-xs font-bold transition-all ${
                isRunning
                  ? 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                  : 'bg-stone-800 hover:bg-stone-700 text-stone-200'
              }`}
              title={isRunning ? 'Pause Timer' : 'Start Extraction Timer'}
            >
              {isRunning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={handleReset}
              className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-stone-200 text-xs"
              title="Reset Timer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Interactive Dial-In Tool */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dial-In Parameters Card */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-5">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <div className="flex items-center gap-2">
                <Flame className="w-4 h-4 text-amber-500" />
                <h3 className="text-sm font-bold text-stone-100">Dial-In & Brew Ratio Engine</h3>
              </div>

              {/* Method Switcher */}
              <div className="flex gap-1 bg-stone-950 p-1 rounded-xl border border-stone-800">
                {(['Espresso', 'V60', 'Pourover Chemex', 'Aeropress'] as const).map((m) => (
                  <button
                    key={m}
                    onClick={() => {
                      setSelectedMethod(m);
                      if (m === 'Espresso') {
                        setDose(18.5);
                        setRatioMultiplier(2.05);
                        setWaterTemp(93.5);
                        setGrindSize('Mythos 2.35');
                      } else if (m === 'V60') {
                        setDose(15.0);
                        setRatioMultiplier(16.3);
                        setWaterTemp(94.0);
                        setGrindSize('Comandante 24 Clicks');
                      } else if (m === 'Pourover Chemex') {
                        setDose(28.0);
                        setRatioMultiplier(16.0);
                        setWaterTemp(92.5);
                        setGrindSize('EK43 #7.5');
                      } else {
                        setDose(14.0);
                        setRatioMultiplier(14.5);
                        setWaterTemp(88.0);
                        setGrindSize('Wilfa 18');
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition-all ${
                      selectedMethod === m
                        ? 'bg-amber-600 text-stone-950 shadow-sm'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {m}
                  </button>
                ))}
              </div>
            </div>

            {/* Form grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">Target Bean Lot</label>
                <select
                  value={selectedBeanId}
                  onChange={(e) => setSelectedBeanId(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-200"
                >
                  {beans.map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.name} ({b.origin} • {b.process})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Grinder & Setting
                </label>
                <input
                  type="text"
                  value={grindSize}
                  onChange={(e) => setGrindSize(e.target.value)}
                  placeholder="e.g. Mahlkonig E65S #1.8"
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-100"
                />
              </div>

              {/* Dose Slider */}
              <div className="bg-stone-950/70 p-3 rounded-xl border border-stone-800/80">
                <div className="flex justify-between text-xs font-semibold text-stone-300 mb-1">
                  <span>Dry Coffee Dose</span>
                  <span className="text-amber-400 font-bold">{dose} grams</span>
                </div>
                <input
                  type="range"
                  min={selectedMethod === 'Espresso' ? 14 : 10}
                  max={selectedMethod === 'Espresso' ? 24 : 45}
                  step={0.1}
                  value={dose}
                  onChange={(e) => setDose(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Ratio Slider */}
              <div className="bg-stone-950/70 p-3 rounded-xl border border-stone-800/80">
                <div className="flex justify-between text-xs font-semibold text-stone-300 mb-1">
                  <span>Brew Ratio</span>
                  <span className="text-amber-400 font-bold">1:{ratioMultiplier}</span>
                </div>
                <input
                  type="range"
                  min={selectedMethod === 'Espresso' ? 1.5 : 12.0}
                  max={selectedMethod === 'Espresso' ? 3.0 : 18.0}
                  step={selectedMethod === 'Espresso' ? 0.05 : 0.1}
                  value={ratioMultiplier}
                  onChange={(e) => setRatioMultiplier(Number(e.target.value))}
                  className="w-full accent-amber-500"
                />
              </div>

              {/* Temperature */}
              <div className="bg-stone-950/70 p-3 rounded-xl border border-stone-800/80">
                <div className="flex justify-between text-xs font-semibold text-stone-300 mb-1">
                  <span className="flex items-center gap-1">
                    <Droplets className="w-3.5 h-3.5 text-cyan-400" />
                    Water Temp
                  </span>
                  <span className="text-cyan-400 font-bold">{waterTemp}°C</span>
                </div>
                <input
                  type="range"
                  min={85}
                  max={98}
                  step={0.5}
                  value={waterTemp}
                  onChange={(e) => setWaterTemp(Number(e.target.value))}
                  className="w-full accent-cyan-500"
                />
              </div>

              {/* Calculated Yield Outcome */}
              <div className="bg-gradient-to-br from-amber-950/40 to-stone-950 p-3 rounded-xl border border-amber-800/50 flex flex-col justify-between">
                <span className="text-xs font-semibold text-amber-300">Calculated Extraction Yield</span>
                <div className="flex items-baseline gap-2">
                  <span className="text-2xl font-black text-amber-400">{calculatedYield}g</span>
                  <span className="text-xs text-stone-400">
                    liquid in cup ({seconds > 0 ? `${seconds}s recorded` : 'target 26-28s'})
                  </span>
                </div>
              </div>
            </div>

            {/* Sensory Tasting Notes & Barista Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Sensory Cupping Profile
                </label>
                <input
                  type="text"
                  value={tastingNotes}
                  onChange={(e) => setTastingNotes(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-100"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-stone-300 mb-1">
                  Barista Flow Notes
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-stone-800">
              <button
                id="log-dial-in-recipe-btn"
                onClick={handleSaveRecipe}
                className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md"
              >
                <Check className="w-4 h-4" />
                <span>Save to Active Barista Recipes</span>
              </button>
            </div>
          </div>

          {/* Active Dial-In Recipes Table */}
          <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2">
              <Clock className="w-4 h-4 text-amber-500" />
              <span>Current Calibrated Barista Recipes</span>
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {recipes.map((rec) => (
                <div
                  key={rec.id}
                  className="bg-stone-950 border border-stone-800 rounded-xl p-3.5 space-y-2 text-xs"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-bold uppercase tracking-wider text-amber-400">
                        {rec.method}
                      </span>
                      <h4 className="font-bold text-stone-100 text-sm mt-0.5">{rec.coffeeName}</h4>
                    </div>
                    <span className="px-2 py-0.5 rounded bg-stone-800 text-stone-300 text-[10px] font-mono font-bold">
                      {rec.ratio}
                    </span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 bg-stone-900/90 p-2 rounded-lg text-center border border-stone-800">
                    <div>
                      <span className="text-[10px] text-stone-500 block">Dose</span>
                      <span className="font-bold text-stone-200">{rec.doseGrams}g</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 block">Yield</span>
                      <span className="font-bold text-amber-400">{rec.yieldGrams}g</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 block">Time</span>
                      <span className="font-bold text-stone-200">{rec.timeSeconds}s</span>
                    </div>
                  </div>

                  <div className="text-[11px] text-stone-400">
                    <span className="text-stone-500">Grinder:</span> {rec.grindSize} • {rec.waterTempCelsius}°C
                  </div>

                  <div className="flex flex-wrap gap-1 pt-1">
                    {rec.flavorProfile.map((f, i) => (
                      <span
                        key={i}
                        className="px-1.5 py-0.5 rounded text-[10px] bg-stone-800 text-stone-300 border border-stone-700"
                      >
                        {f}
                      </span>
                    ))}
                  </div>

                  <p className="text-[10px] text-stone-500 italic pt-1 border-t border-stone-800">
                    Dialed in by {rec.dialedInBy} • {rec.updatedAt}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right 1 Col: AI Extraction Diagnostics & Sensory Troubleshooter */}
        <div className="space-y-4">
          <div className="bg-gradient-to-b from-stone-900 to-stone-950 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
            <div className="flex items-center gap-2 pb-2 border-b border-stone-800">
              <Sparkles className="w-4 h-4 text-amber-400" />
              <h3 className="text-sm font-bold text-stone-100">AI Espresso Troubleshooter</h3>
            </div>

            <p className="text-xs text-stone-400">
              Is the extraction rushing, channeling, or tasting astringent? Tell Barista Copilot what you taste or observe:
            </p>

            {/* Quick Diagnostic Issue Buttons */}
            <div className="space-y-1.5">
              {[
                'Shot pulled in 17s, watery crema and sour lemon finish',
                'Shot choked machine at 38s, bitter ash astringency',
                'Good time (27s) but harsh citric acidity overpowering floral notes',
                'V60 bed clogged at 4:30, brew tastes muddy and over-extracted',
              ].map((issue, idx) => (
                <button
                  key={idx}
                  onClick={() => setDiagnosticIssue(issue)}
                  className="w-full text-left p-2 rounded-lg bg-stone-950 hover:bg-stone-800 text-[11px] text-stone-300 hover:text-amber-200 border border-stone-800 transition-all truncate"
                >
                  "{issue}"
                </button>
              ))}
            </div>

            <div>
              <textarea
                value={diagnosticIssue}
                onChange={(e) => setDiagnosticIssue(e.target.value)}
                placeholder="Or describe the taste issue / puck resistance..."
                rows={3}
                className="w-full bg-stone-950 border border-stone-700 rounded-xl p-3 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
              />
            </div>

            <button
              onClick={handleAskAiDiagnosis}
              disabled={loadingAdvice || !diagnosticIssue.trim()}
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all"
            >
              {loadingAdvice ? (
                <span className="w-4 h-4 border-2 border-stone-950 border-t-transparent rounded-full animate-spin" />
              ) : (
                <Sparkles className="w-4 h-4" />
              )}
              <span>Analyze Extraction & Adjust</span>
            </button>

            {aiAdvice && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-stone-950 border border-amber-800/60 rounded-xl p-3.5 text-xs text-stone-200 space-y-2 mt-3"
              >
                <span className="font-bold text-amber-400 block text-xs">
                  Barista Sensory Recommendation:
                </span>
                <div className="whitespace-pre-line text-stone-300 leading-relaxed pl-1 text-[11px]">
                  {aiAdvice}
                </div>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
