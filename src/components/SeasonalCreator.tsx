import React, { useState } from 'react';
import { Sparkles, DollarSign, Coffee, Plus, CheckCircle2, Flame, Droplets, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface SeasonalDrink {
  name: string;
  tagline: string;
  base: string;
  ingredients: string[];
  instructions: string[];
  tastingNotes: string[];
  recommendedPrice: string;
  estimatedCost: string;
  profitMargin: string;
  baristaTip: string;
}

interface SeasonalCreatorProps {
  onAddDrinkToCatalog: (drink: { name: string; price: number; category: string; size: string }) => void;
}

const samplePresets = [
  { theme: 'Spring Botanical Cloud Cortado', ingredients: 'Orange blossom water, lavender foam, honey drizzle', season: 'Spring' },
  { theme: 'Smoked Vanilla Nitro Cascara Tonic', ingredients: 'Nitro cold brew, tonic water, smoked vanilla syrup, charred rosemary', season: 'Summer' },
  { theme: 'Cardamom Roasted Pistachio Oat Latte', ingredients: 'Cardamom infusion, pistachio butter syrup, oat microfoam', season: 'Autumn' },
  { theme: 'Salted Brown Butter & Tonka Mocha', ingredients: 'Brown butter syrup, Valrhona 70% dark chocolate ganache, tonka bean dust', season: 'Winter' },
];

export const SeasonalCreator: React.FC<SeasonalCreatorProps> = ({ onAddDrinkToCatalog }) => {
  const [season, setSeason] = useState('Spring');
  const [baseType, setBaseType] = useState('Espresso');
  const [conceptNotes, setConceptNotes] = useState('Lavender honey, silky oat foam, sea salt');
  const [createdDrink, setCreatedDrink] = useState<SeasonalDrink | null>(null);
  const [loading, setLoading] = useState(false);
  const [addedSuccess, setAddedSuccess] = useState(false);

  const handleGenerate = async () => {
    setLoading(true);
    setAddedSuccess(false);
    try {
      const res = await fetch('/api/generate-special', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          theme: `${season} Signature ${baseType}`,
          ingredients: conceptNotes,
          season,
        }),
      });
      const data = await res.json();
      setCreatedDrink(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToMenu = () => {
    if (!createdDrink) return;
    const priceNum = parseFloat(createdDrink.recommendedPrice.replace('$', '')) || 6.5;
    onAddDrinkToCatalog({
      name: createdDrink.name,
      price: priceNum,
      category: 'seasonal',
      size: '12oz',
    });
    setAddedSuccess(true);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-stone-900 border border-stone-800 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-100">AI Seasonal Beverage & Margin Crafter</h2>
            <p className="text-xs text-stone-400">
              Formulate signature craft drinks with precise recipes, COGS breakdown, and margin analysis
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Creator Controls */}
        <div className="bg-stone-900 border border-stone-800 rounded-2xl p-5 shadow-sm space-y-4">
          <h3 className="text-sm font-bold text-stone-100 flex items-center gap-2 pb-2 border-b border-stone-800">
            <Flame className="w-4 h-4 text-amber-500" />
            <span>Drink Concept Parameters</span>
          </h3>

          {/* Preset Chips */}
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-stone-400 block mb-1.5">
              Inspire from Seasonal Concepts:
            </span>
            <div className="space-y-1.5">
              {samplePresets.map((preset, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    setSeason(preset.season);
                    setConceptNotes(preset.ingredients);
                  }}
                  className="w-full text-left p-2 rounded-lg bg-stone-950 hover:bg-stone-800 border border-stone-800 text-[11px] text-stone-300 hover:text-amber-300 transition-all flex items-center justify-between"
                >
                  <span className="font-medium truncate">{preset.theme}</span>
                  <span className="text-[10px] text-stone-500">{preset.season}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">Target Season</label>
            <div className="grid grid-cols-2 gap-2">
              {['Spring', 'Summer', 'Autumn', 'Winter'].map((s) => (
                <button
                  key={s}
                  onClick={() => setSeason(s)}
                  className={`py-1.5 rounded-lg text-xs font-semibold border transition-all ${
                    season === s
                      ? 'bg-amber-600 text-stone-950 border-amber-500 font-bold'
                      : 'bg-stone-950 text-stone-300 border-stone-800 hover:bg-stone-800'
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">Beverage Base</label>
            <select
              value={baseType}
              onChange={(e) => setBaseType(e.target.value)}
              className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-2 text-xs text-stone-200"
            >
              <option value="Espresso (Double Shot)">Double Espresso Base</option>
              <option value="Nitro Cold Brew">Nitro Cold Brew on Tap</option>
              <option value="Kyoto Style Slow Drip">Kyoto Style Slow Drip</option>
              <option value="Ceremonial Uji Matcha">Ceremonial Uji Matcha</option>
              <option value="Cascara Coffee Cherry Tonic">Cascara Coffee Cherry Tea</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-stone-300 mb-1">
              Desired Flavors & Botanical Notes
            </label>
            <textarea
              rows={3}
              value={conceptNotes}
              onChange={(e) => setConceptNotes(e.target.value)}
              placeholder="e.g. Cardamom, roasted pistachio, cold foam, smoked honey..."
              className="w-full bg-stone-950 border border-stone-700 rounded-xl p-3 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            id="generate-signature-drink-btn"
            onClick={handleGenerate}
            disabled={loading}
            className="w-full py-2.5 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold rounded-xl text-xs flex items-center justify-center gap-2 shadow-md transition-all"
          >
            {loading ? (
              <RefreshCw className="w-4 h-4 animate-spin" />
            ) : (
              <Sparkles className="w-4 h-4" />
            )}
            <span>Formulate Signature Recipe</span>
          </button>
        </div>

        {/* Generated Drink Card & Margin Analysis */}
        <div className="lg:col-span-2">
          {createdDrink ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-stone-900 border border-stone-800 rounded-2xl p-6 shadow-md space-y-5"
            >
              {/* Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 border-b border-stone-800 pb-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-950 text-amber-300 border border-amber-800">
                    {season} Specialty Creation
                  </span>
                  <h3 className="text-xl font-bold text-amber-50 mt-1.5">{createdDrink.name}</h3>
                  <p className="text-xs text-stone-400 italic">{createdDrink.tagline}</p>
                </div>

                <button
                  id="add-to-live-kds-menu-btn"
                  onClick={handleAddToMenu}
                  disabled={addedSuccess}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-md flex-shrink-0 ${
                    addedSuccess
                      ? 'bg-emerald-600 text-stone-950'
                      : 'bg-amber-600 hover:bg-amber-500 text-stone-950'
                  }`}
                >
                  {addedSuccess ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Added to Barista Menu!</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      <span>Add to Shop Menu ({createdDrink.recommendedPrice})</span>
                    </>
                  )}
                </button>
              </div>

              {/* Financial & Margin Overview */}
              <div className="grid grid-cols-3 gap-3 bg-stone-950 p-3.5 rounded-xl border border-stone-800 text-center">
                <div>
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                    Retail Price
                  </span>
                  <span className="text-base font-bold text-amber-400">
                    {createdDrink.recommendedPrice}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                    Est. Ingredient Cost
                  </span>
                  <span className="text-base font-bold text-stone-300">
                    {createdDrink.estimatedCost}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-stone-500 uppercase font-semibold block">
                    Profit Margin
                  </span>
                  <span className="text-base font-bold text-emerald-400">
                    {createdDrink.profitMargin}
                  </span>
                </div>
              </div>

              {/* Recipe Specifications */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="bg-stone-950/70 p-4 rounded-xl border border-stone-800/80 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Ingredients & Ratios
                  </h4>
                  <ul className="space-y-1.5 text-xs text-stone-300">
                    {createdDrink.ingredients.map((ing, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 flex-shrink-0" />
                        <span>{ing}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="bg-stone-950/70 p-4 rounded-xl border border-stone-800/80 space-y-2">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Barista Build Steps
                  </h4>
                  <ol className="space-y-1.5 text-xs text-stone-300 list-decimal list-inside">
                    {createdDrink.instructions.map((step, idx) => (
                      <li key={idx} className="leading-relaxed">
                        <span className="text-stone-200">{step}</span>
                      </li>
                    ))}
                  </ol>
                </div>
              </div>

              {/* Tasting notes & Barista efficiency tip */}
              <div className="space-y-2 pt-2 border-t border-stone-800">
                <div className="flex items-center gap-2">
                  <span className="text-xs font-semibold text-stone-400">Tasting Notes:</span>
                  <div className="flex flex-wrap gap-1">
                    {createdDrink.tastingNotes.map((note, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-0.5 bg-stone-800 text-amber-200 rounded-full text-[10px] border border-stone-700 font-medium"
                      >
                        {note}
                      </span>
                    ))}
                  </div>
                </div>

                {createdDrink.baristaTip && (
                  <div className="bg-amber-950/30 border border-amber-800/50 p-2.5 rounded-xl text-xs text-amber-200/90 flex items-start gap-2">
                    <span className="font-bold text-amber-400">💡 Barista Rush Tip:</span>
                    <span>{createdDrink.baristaTip}</span>
                  </div>
                )}
              </div>
            </motion.div>
          ) : (
            <div className="bg-stone-900 border border-stone-800 rounded-2xl p-12 text-center text-stone-500 flex flex-col items-center justify-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-stone-800 flex items-center justify-center text-amber-400/80">
                <Sparkles className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-stone-300">No Custom Beverage Generated Yet</h4>
              <p className="text-xs text-stone-400 max-w-sm">
                Pick a season, beverage base, and flavor concept, then let Gemini formulate a profitable signature drink for your coffee bar.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
