import React, { useState } from 'react';
import { CoffeeBean, InventorySupply } from '../types';
import {
  Coffee,
  AlertTriangle,
  Plus,
  Minus,
  Sparkles,
  Package,
  Calendar,
  Layers,
  MapPin,
  TrendingDown,
  RefreshCw,
  CheckCircle,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface BeanCellarInventoryProps {
  beans: CoffeeBean[];
  supplies: InventorySupply[];
  onUpdateBeanStock: (id: string, newStock: number) => void;
  onUpdateSupplyStock: (id: string, newStock: number) => void;
  onAddBean: (newBean: CoffeeBean) => void;
}

export const BeanCellarInventory: React.FC<BeanCellarInventoryProps> = ({
  beans,
  supplies,
  onUpdateBeanStock,
  onUpdateSupplyStock,
  onAddBean,
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'beans' | 'supplies'>('beans');
  const [showAddBeanModal, setShowAddBeanModal] = useState(false);
  const [aiRestockAdvice, setAiRestockAdvice] = useState<string | null>(null);
  const [loadingAi, setLoadingAi] = useState(false);

  // New Bean form state
  const [beanName, setBeanName] = useState('');
  const [origin, setOrigin] = useState('');
  const [region, setRegion] = useState('');
  const [process, setProcess] = useState<'Washed' | 'Natural' | 'Honey' | 'Anaerobic'>('Washed');
  const [roastLevel, setRoastLevel] = useState<'Light' | 'Medium-Light' | 'Medium' | 'Medium-Dark'>('Light');
  const [tastingNotes, setTastingNotes] = useState('');
  const [stockKg, setStockKg] = useState(10);
  const [costPerKg, setCostPerKg] = useState(25);

  const handleFetchAiRestockAdvice = async () => {
    setLoadingAi(true);
    try {
      const lowStockBeans = beans.filter((b) => b.stockKg <= b.minStockKg);
      const lowStockSupplies = supplies.filter((s) => s.currentStock <= s.minThreshold);

      const prompt = `Analyze our craft coffee shop inventory and give an actionable restock procurement advisory for the owner:
Low stock coffee beans: ${JSON.stringify(lowStockBeans.map((b) => ({ name: b.name, currentKg: b.stockKg, minKg: b.minStockKg })))}
Low stock bar supplies: ${JSON.stringify(lowStockSupplies.map((s) => ({ name: s.name, stock: s.currentStock, unit: s.unit, min: s.minThreshold })))}
All beans: ${JSON.stringify(beans.map((b) => ({ name: b.name, stockKg: b.stockKg })))}

Provide a concise 3-bullet priority reorder plan with suggested order quantities and roast scheduling advice for the coming weekend rush.`;

      const res = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: prompt }),
      });
      const data = await res.json();
      if (data.text) {
        setAiRestockAdvice(data.text);
      }
    } catch (e) {
      console.error(e);
      setAiRestockAdvice('Failed to generate restock recommendations.');
    } finally {
      setLoadingAi(false);
    }
  };

  const handleAddBeanSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!beanName.trim() || !origin.trim()) return;

    const newBean: CoffeeBean = {
      id: `bean-${Date.now()}`,
      name: beanName,
      origin,
      region: region || origin,
      process,
      roastLevel,
      roastDate: new Date().toISOString().split('T')[0],
      altitude: '1,800m',
      variety: 'Heirloom / Specialty',
      tastingNotes: tastingNotes.split(',').map((s) => s.trim()).filter(Boolean),
      stockKg: Number(stockKg),
      minStockKg: 5,
      costPerKg: Number(costPerKg),
      supplier: 'Direct Specialty Trade',
    };

    onAddBean(newBean);
    setShowAddBeanModal(false);
    setBeanName('');
    setOrigin('');
    setTastingNotes('');
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-stone-900 border border-stone-800 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Package className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-100">Bean Cellar & Bar Inventory</h2>
            <p className="text-xs text-stone-400">
              Single-origin green & roasted lots, roast dates, oat/dairy supplies & AI restock forecasting
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            id="ai-restock-advice-btn"
            onClick={handleFetchAiRestockAdvice}
            disabled={loadingAi}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-stone-800 hover:bg-stone-700 text-amber-300 border border-stone-700 hover:border-amber-500/40 rounded-lg text-xs font-semibold transition-all shadow-sm"
          >
            {loadingAi ? (
              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            )}
            <span>AI Restock Forecast</span>
          </button>

          <button
            id="log-new-bean-btn"
            onClick={() => setShowAddBeanModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold rounded-lg text-xs transition-all shadow-sm"
          >
            <Plus className="w-4 h-4" />
            <span>Add Coffee Bean</span>
          </button>
        </div>
      </div>

      {/* AI Restock Advisory Banner */}
      {aiRestockAdvice && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-amber-950/40 border border-amber-700/50 rounded-xl p-4 text-xs text-amber-100 space-y-2 relative"
        >
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 font-bold text-amber-300">
              <Sparkles className="w-4 h-4" />
              <span>AI Procurement & Roasting Advisory</span>
            </div>
            <button
              onClick={() => setAiRestockAdvice(null)}
              className="text-stone-400 hover:text-stone-200 text-xs"
            >
              Dismiss
            </button>
          </div>
          <div className="whitespace-pre-line text-stone-200 leading-relaxed pl-6">
            {aiRestockAdvice}
          </div>
        </motion.div>
      )}

      {/* Sub tabs: Beans vs General Supplies */}
      <div className="flex items-center space-x-2 border-b border-stone-800 pb-2">
        <button
          onClick={() => setActiveSubTab('beans')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'beans'
              ? 'bg-amber-700 text-white shadow-sm'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          <Coffee className="w-3.5 h-3.5" />
          <span>Roasted Coffee Beans ({beans.length} origins)</span>
        </button>
        <button
          onClick={() => setActiveSubTab('supplies')}
          className={`flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all ${
            activeSubTab === 'supplies'
              ? 'bg-amber-700 text-white shadow-sm'
              : 'text-stone-400 hover:text-stone-200 hover:bg-stone-800'
          }`}
        >
          <Layers className="w-3.5 h-3.5" />
          <span>Dairy, Syrups & Packaging ({supplies.length} items)</span>
        </button>
      </div>

      {/* Bean Cellar View */}
      {activeSubTab === 'beans' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {beans.map((bean) => {
            const isLowStock = bean.stockKg <= bean.minStockKg;
            return (
              <motion.div
                key={bean.id}
                layout
                className={`bg-stone-900 border rounded-xl p-4 shadow-sm flex flex-col justify-between space-y-3 transition-all ${
                  isLowStock ? 'border-amber-600/70 bg-amber-950/10' : 'border-stone-800'
                }`}
              >
                <div>
                  {/* Bean Header */}
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div>
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                        <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400">
                          {bean.origin}
                        </span>
                      </div>
                      <h3 className="text-sm font-bold text-stone-100 mt-0.5">{bean.name}</h3>
                      <p className="text-[11px] text-stone-400">{bean.region}</p>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${
                        bean.process === 'Anaerobic'
                          ? 'bg-purple-950 text-purple-300 border border-purple-800'
                          : bean.process === 'Natural'
                          ? 'bg-amber-950 text-amber-300 border border-amber-800'
                          : 'bg-stone-800 text-stone-300 border border-stone-700'
                      }`}
                    >
                      {bean.process}
                    </span>
                  </div>

                  {/* Roast date & details */}
                  <div className="grid grid-cols-2 gap-2 text-xs bg-stone-950/60 p-2 rounded-lg border border-stone-800/80 mb-3">
                    <div>
                      <span className="text-[10px] text-stone-500 block">Roast Level</span>
                      <span className="text-stone-200 font-medium">{bean.roastLevel}</span>
                    </div>
                    <div>
                      <span className="text-[10px] text-stone-500 block">Roast Date</span>
                      <span className="text-stone-200 font-medium flex items-center gap-1">
                        <Calendar className="w-3 h-3 text-stone-400" />
                        {bean.roastDate}
                      </span>
                    </div>
                  </div>

                  {/* Tasting Notes */}
                  <div className="mb-3">
                    <span className="text-[10px] uppercase font-semibold text-stone-500 block mb-1">
                      Tasting Profile
                    </span>
                    <div className="flex flex-wrap gap-1">
                      {bean.tastingNotes.map((note, idx) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 bg-stone-800 text-amber-200/90 rounded-full text-[10px] font-medium border border-stone-700/60"
                        >
                          {note}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Stock Controls */}
                <div className="pt-2 border-t border-stone-800/80 flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-stone-400">Stock:</span>
                      <span
                        className={`text-sm font-bold ${
                          isLowStock ? 'text-amber-400 flex items-center gap-1' : 'text-stone-100'
                        }`}
                      >
                        {bean.stockKg.toFixed(1)} kg
                        {isLowStock && <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />}
                      </span>
                    </div>
                    <span className="text-[10px] text-stone-500">
                      ${bean.costPerKg.toFixed(2)}/kg cost
                    </span>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() =>
                        onUpdateBeanStock(bean.id, Math.max(0, bean.stockKg - 0.5))
                      }
                      className="w-7 h-7 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-300 flex items-center justify-center text-xs font-bold border border-stone-700"
                      title="Deduct 0.5kg"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <button
                      onClick={() => onUpdateBeanStock(bean.id, bean.stockKg + 1.0)}
                      className="w-7 h-7 rounded-lg bg-amber-600/30 hover:bg-amber-600/50 text-amber-300 flex items-center justify-center text-xs font-bold border border-amber-600/50"
                      title="Add 1.0kg roast batch"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* General Supplies View */}
      {activeSubTab === 'supplies' && (
        <div className="bg-stone-900 border border-stone-800 rounded-xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-stone-300">
              <thead className="bg-stone-950 text-stone-400 text-[11px] uppercase tracking-wider border-b border-stone-800">
                <tr>
                  <th className="py-3 px-4">Item Name</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Current Stock</th>
                  <th className="py-3 px-4">Threshold</th>
                  <th className="py-3 px-4">Unit Cost</th>
                  <th className="py-3 px-4 text-right">Stock Adjust</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-800">
                {supplies.map((item) => {
                  const isLow = item.currentStock <= item.minThreshold;
                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-stone-800/40 transition-colors ${
                        isLow ? 'bg-amber-950/20' : ''
                      }`}
                    >
                      <td className="py-3 px-4 font-semibold text-stone-100 flex items-center gap-2">
                        {item.name}
                        {isLow && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-900 text-amber-300 border border-amber-700">
                            Low Stock
                          </span>
                        )}
                      </td>
                      <td className="py-3 px-4 capitalize text-stone-400">{item.category}</td>
                      <td className="py-3 px-4 font-bold text-stone-100">
                        {item.currentStock} {item.unit}
                      </td>
                      <td className="py-3 px-4 text-stone-400">{item.minThreshold} {item.unit}</td>
                      <td className="py-3 px-4 text-stone-300">${item.costPerUnit.toFixed(2)}</td>
                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() =>
                              onUpdateSupplyStock(item.id, Math.max(0, item.currentStock - 1))
                            }
                            className="p-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() => onUpdateSupplyStock(item.id, item.currentStock + 1)}
                            className="p-1 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 border border-stone-700"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                          <button
                            onClick={() =>
                              onUpdateSupplyStock(item.id, item.currentStock + item.reorderQuantity)
                            }
                            className="px-2 py-1 rounded bg-amber-700 hover:bg-amber-600 text-white text-[10px] font-bold"
                          >
                            +{item.reorderQuantity} Case
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Add New Bean Modal */}
      <AnimatePresence>
        {showAddBeanModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-stone-900 border border-stone-800 rounded-2xl p-6 w-full max-w-lg shadow-2xl text-stone-100 space-y-4"
            >
              <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <Coffee className="w-5 h-5 text-amber-500" />
                  <h3 className="text-base font-bold text-stone-100">Log New Bean Roast Lot</h3>
                </div>
                <button
                  onClick={() => setShowAddBeanModal(false)}
                  className="text-stone-400 hover:text-stone-200 text-lg font-bold px-2"
                >
                  ✕
                </button>
              </div>

              <form onSubmit={handleAddBeanSubmit} className="space-y-3">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Coffee Lot / Producer Name
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Kenya Nyeri Peaberry Gakuyu-ini"
                    value={beanName}
                    onChange={(e) => setBeanName(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">Origin Country</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kenya"
                      value={origin}
                      onChange={(e) => setOrigin(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">Region / Farm</label>
                    <input
                      type="text"
                      placeholder="e.g. Nyeri County"
                      value={region}
                      onChange={(e) => setRegion(e.target.value)}
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-100"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">Processing Method</label>
                    <select
                      value={process}
                      onChange={(e) => setProcess(e.target.value as any)}
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-200"
                    >
                      <option value="Washed">Fully Washed</option>
                      <option value="Natural">Natural / Dry Processed</option>
                      <option value="Honey">Honey Process</option>
                      <option value="Anaerobic">Anaerobic Fermentation</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">Roast Profile</label>
                    <select
                      value={roastLevel}
                      onChange={(e) => setRoastLevel(e.target.value as any)}
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-200"
                    >
                      <option value="Light">Light (Filter/Nordic)</option>
                      <option value="Medium-Light">Medium-Light</option>
                      <option value="Medium">Medium (Modern Espresso)</option>
                      <option value="Medium-Dark">Medium-Dark</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Tasting Notes (comma separated)
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Blackcurrant, Pink Grapefruit, Cane Sugar"
                    value={tastingNotes}
                    onChange={(e) => setTastingNotes(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-100"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">Initial Stock (kg)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={stockKg}
                      onChange={(e) => setStockKg(Number(e.target.value))}
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-100"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-stone-300 mb-1">Cost Per kg ($)</label>
                    <input
                      type="number"
                      step="0.5"
                      value={costPerKg}
                      onChange={(e) => setCostPerKg(Number(e.target.value))}
                      className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3 py-1.5 text-xs text-stone-100"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-3 border-t border-stone-800">
                  <button
                    type="button"
                    onClick={() => setShowAddBeanModal(false)}
                    className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-bold rounded-xl text-xs flex items-center gap-1.5"
                  >
                    <CheckCircle className="w-4 h-4" />
                    <span>Save to Bean Cellar</span>
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
