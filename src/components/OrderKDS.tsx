import React, { useState } from 'react';
import { Order, OrderStatus, OrderItem } from '../types';
import { standardMenuCatalog } from '../data/initialData';
import {
  Coffee,
  Plus,
  Clock,
  CheckCircle2,
  AlertCircle,
  Play,
  Check,
  Search,
  Sparkles,
  Flame,
  Radio,
  Trash2,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface OrderKDSProps {
  orders: Order[];
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onAddOrder: (newOrder: Partial<Order>) => void;
  onDeleteOrder: (orderId: string) => void;
}

export const OrderKDS: React.FC<OrderKDSProps> = ({
  orders,
  onUpdateOrderStatus,
  onAddOrder,
  onDeleteOrder,
}) => {
  const [showNewOrderModal, setShowNewOrderModal] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');

  // New Order Form state
  const [customerName, setCustomerName] = useState('');
  const [selectedItems, setSelectedItems] = useState<OrderItem[]>([]);
  const [customNotes, setCustomNotes] = useState('');
  const [selectedMilk, setSelectedMilk] = useState('Whole Milk');
  const [selectedSyrup, setSelectedSyrup] = useState('None');

  const filteredOrders = orders.filter((o) => {
    const matchesSearch =
      o.customerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      o.items.some((it) => it.name.toLowerCase().includes(searchQuery.toLowerCase())) ||
      o.orderNumber.toString().includes(searchQuery);
    return matchesSearch;
  });

  const pendingOrders = filteredOrders.filter((o) => o.status === 'pending');
  const brewingOrders = filteredOrders.filter((o) => o.status === 'brewing');
  const readyOrders = filteredOrders.filter((o) => o.status === 'ready');
  const completedOrders = filteredOrders.filter((o) => o.status === 'completed').slice(0, 8);

  const handleAddItemToCart = (menuItem: typeof standardMenuCatalog[0]) => {
    const item: OrderItem = {
      id: `it-${Date.now()}-${Math.random().toString(36).substr(2, 4)}`,
      name: menuItem.name,
      price: menuItem.price,
      size: menuItem.size as any,
      milk: selectedMilk !== 'None' ? selectedMilk : undefined,
      syrup: selectedSyrup !== 'None' ? selectedSyrup : undefined,
      category: menuItem.category as any,
    };
    setSelectedItems((prev) => [...prev, item]);
  };

  const handleRemoveItem = (index: number) => {
    setSelectedItems((prev) => prev.filter((_, i) => i !== index));
  };

  const calculateTotal = () => {
    return selectedItems.reduce((sum, it) => sum + it.price, 0);
  };

  const handleCreateOrderSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedItems.length === 0) return;

    onAddOrder({
      customerName: customerName.trim() || 'Walk-in Guest',
      items: selectedItems,
      total: calculateTotal(),
      status: 'pending',
      notes: customNotes.trim() || undefined,
      source: 'pos',
    });

    // Reset
    setCustomerName('');
    setSelectedItems([]);
    setCustomNotes('');
    setShowNewOrderModal(false);
  };

  return (
    <div className="space-y-6">
      {/* Action and Search Top Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-stone-900 border border-stone-800 p-4 rounded-xl shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-amber-600/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Coffee className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-stone-100">Barista Kitchen Display System (KDS)</h2>
            <p className="text-xs text-stone-400">
              Live espresso bar tickets, voice order queue & brew status pipeline
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="relative flex-1 sm:w-64">
            <Search className="w-4 h-4 text-stone-400 absolute left-3 top-2.5" />
            <input
              id="kds-search-input"
              type="text"
              placeholder="Search ticket, name, or drink..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-stone-950 border border-stone-700 rounded-lg pl-9 pr-3 py-1.5 text-xs text-stone-100 placeholder-stone-500 focus:outline-none focus:border-amber-500"
            />
          </div>

          <button
            id="punch-new-order-btn"
            onClick={() => setShowNewOrderModal(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-amber-600 hover:bg-amber-500 text-stone-950 font-semibold rounded-lg text-xs transition-all shadow-sm flex-shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Punch Order</span>
          </button>
        </div>
      </div>

      {/* 4-Column Barista Workflow Kanban Board */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* 1. Pending Column */}
        <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3.5 flex flex-col min-h-[500px]">
          <div className="flex items-center justify-between border-b border-stone-800 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-200">
                Incoming Queue
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-amber-950 text-amber-300 border border-amber-800/60">
              {pendingOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar">
            {pendingOrders.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-stone-500 text-xs text-center">
                <Coffee className="w-6 h-6 text-stone-600 mb-1 opacity-60" />
                <span>No incoming tickets</span>
              </div>
            ) : (
              pendingOrders.map((order) => (
                <OrderTicketCard
                  key={order.id}
                  order={order}
                  onNext={() => onUpdateOrderStatus(order.id, 'brewing')}
                  onCancel={() => onDeleteOrder(order.id)}
                  nextLabel="Start Pulling"
                  nextColor="bg-amber-600 hover:bg-amber-500 text-stone-950"
                />
              ))
            )}
          </div>
        </div>

        {/* 2. Brewing / Steaming Column */}
        <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3.5 flex flex-col min-h-[500px]">
          <div className="flex items-center justify-between border-b border-stone-800 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-200">
                Brewing & Steaming
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-cyan-950 text-cyan-300 border border-cyan-800/60">
              {brewingOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar">
            {brewingOrders.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-stone-500 text-xs text-center">
                <Flame className="w-6 h-6 text-stone-600 mb-1 opacity-60" />
                <span>Barista stations clear</span>
              </div>
            ) : (
              brewingOrders.map((order) => (
                <OrderTicketCard
                  key={order.id}
                  order={order}
                  onNext={() => onUpdateOrderStatus(order.id, 'ready')}
                  onCancel={() => onDeleteOrder(order.id)}
                  nextLabel="Mark Ready"
                  nextColor="bg-cyan-600 hover:bg-cyan-500 text-stone-950"
                />
              ))
            )}
          </div>
        </div>

        {/* 3. Ready at Pickup Counter */}
        <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3.5 flex flex-col min-h-[500px]">
          <div className="flex items-center justify-between border-b border-stone-800 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-200">
                Ready at Bar Counter
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-emerald-950 text-emerald-300 border border-emerald-800/60">
              {readyOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar">
            {readyOrders.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-stone-500 text-xs text-center">
                <CheckCircle2 className="w-6 h-6 text-stone-600 mb-1 opacity-60" />
                <span>No drinks waiting pickup</span>
              </div>
            ) : (
              readyOrders.map((order) => (
                <OrderTicketCard
                  key={order.id}
                  order={order}
                  onNext={() => onUpdateOrderStatus(order.id, 'completed')}
                  onCancel={() => onDeleteOrder(order.id)}
                  nextLabel="Customer Picked Up"
                  nextColor="bg-emerald-600 hover:bg-emerald-500 text-stone-950"
                />
              ))
            )}
          </div>
        </div>

        {/* 4. Completed History */}
        <div className="bg-stone-900/90 border border-stone-800 rounded-xl p-3.5 flex flex-col min-h-[500px]">
          <div className="flex items-center justify-between border-b border-stone-800 pb-2.5 mb-3">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-stone-500" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-stone-400">
                Recent Completed
              </h3>
            </div>
            <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-stone-800 text-stone-400 border border-stone-700">
              {completedOrders.length}
            </span>
          </div>

          <div className="space-y-3 flex-1 overflow-y-auto no-scrollbar opacity-75">
            {completedOrders.length === 0 ? (
              <div className="h-40 flex flex-col items-center justify-center text-stone-500 text-xs text-center">
                <span>No finished tickets yet</span>
              </div>
            ) : (
              completedOrders.map((order) => (
                <div
                  key={order.id}
                  className="bg-stone-950/60 border border-stone-800 rounded-lg p-3 text-xs text-stone-400 space-y-1.5"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-stone-300">
                      #{order.orderNumber} • {order.customerName}
                    </span>
                    <span className="text-stone-500">${order.total.toFixed(2)}</span>
                  </div>
                  <div className="text-[11px] text-stone-400">
                    {order.items.map((it) => it.name).join(', ')}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {/* New Order Modal */}
      <AnimatePresence>
        {showNewOrderModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-stone-950/80 backdrop-blur-sm p-4 overflow-y-auto">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="bg-stone-900 border border-stone-800 rounded-2xl p-6 w-full max-w-2xl shadow-2xl text-stone-100 space-y-5 my-8"
            >
              <div className="flex items-center justify-between border-b border-stone-800 pb-3">
                <div className="flex items-center gap-2">
                  <Coffee className="w-5 h-5 text-amber-500" />
                  <h3 className="text-base font-bold text-stone-100">Punch New Coffee & Pastry Order</h3>
                </div>
                <button
                  onClick={() => setShowNewOrderModal(false)}
                  className="text-stone-400 hover:text-stone-200 text-lg font-bold px-2"
                >
                  ✕
                </button>
              </div>

              {/* Form Body */}
              <form onSubmit={handleCreateOrderSubmit} className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Customer Name / Seat #
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Alex M., Bar Stool 4"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Milk & Syrup Customizers */}
                <div className="grid grid-cols-2 gap-3 bg-stone-950/60 p-3 rounded-xl border border-stone-800/80">
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      Milk Option
                    </label>
                    <select
                      value={selectedMilk}
                      onChange={(e) => setSelectedMilk(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
                    >
                      <option value="Whole Milk">Straus Organic Whole Milk</option>
                      <option value="Oat Milk">Oatly Barista Edition Oat</option>
                      <option value="Almond Milk">Califia Almond Milk</option>
                      <option value="Skim Milk">Non-Fat Skim</option>
                      <option value="None">Black / No Milk</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-stone-400 mb-1">
                      House Syrup / Infusion
                    </label>
                    <select
                      value={selectedSyrup}
                      onChange={(e) => setSelectedSyrup(e.target.value)}
                      className="w-full bg-stone-900 border border-stone-700 rounded-lg px-2.5 py-1.5 text-xs text-stone-200"
                    >
                      <option value="None">No Syrup (Standard)</option>
                      <option value="Madagascar Vanilla">Madagascar Vanilla</option>
                      <option value="Salted Caramel">Salted Caramel Demerara</option>
                      <option value="Cardamom Honeycomb">Cardamom Honeycomb</option>
                      <option value="Lavender Honey">Lavender Spring Honey</option>
                    </select>
                  </div>
                </div>

                {/* Quick Menu Selection */}
                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1.5">
                    Click items to add:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-48 overflow-y-auto p-1 no-scrollbar">
                    {standardMenuCatalog.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => handleAddItemToCart(item)}
                        className="text-left bg-stone-950 hover:bg-stone-800 hover:border-amber-500/50 border border-stone-800 p-2 rounded-xl text-xs transition-all flex flex-col justify-between"
                      >
                        <span className="font-medium text-stone-200 truncate">{item.name}</span>
                        <div className="flex items-center justify-between mt-1 text-[11px] text-stone-400">
                          <span className="text-amber-400 font-semibold">${item.price.toFixed(2)}</span>
                          <span className="text-stone-500 text-[10px]">{item.size}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Cart summary */}
                {selectedItems.length > 0 && (
                  <div className="bg-stone-950 p-3 rounded-xl border border-stone-800 space-y-2">
                    <div className="flex items-center justify-between text-xs font-bold text-stone-300">
                      <span>Order Items ({selectedItems.length})</span>
                      <span className="text-amber-400">Total: ${calculateTotal().toFixed(2)}</span>
                    </div>
                    <div className="space-y-1.5 max-h-32 overflow-y-auto pr-1">
                      {selectedItems.map((item, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-xs bg-stone-900/80 px-2.5 py-1.5 rounded-lg border border-stone-800"
                        >
                          <div className="truncate pr-2">
                            <span className="text-stone-200 font-medium">{item.name}</span>
                            {(item.milk || item.syrup) && (
                              <span className="text-[10px] text-stone-400 ml-1.5">
                                ({[item.milk, item.syrup].filter(Boolean).join(', ')})
                              </span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 flex-shrink-0">
                            <span className="text-stone-300 font-semibold">${item.price.toFixed(2)}</span>
                            <button
                              type="button"
                              onClick={() => handleRemoveItem(idx)}
                              className="text-red-400 hover:text-red-300"
                            >
                              ✕
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-stone-300 mb-1">
                    Special Barista Notes
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Extra hot, splash of oat on side, warm pastry"
                    value={customNotes}
                    onChange={(e) => setCustomNotes(e.target.value)}
                    className="w-full bg-stone-950 border border-stone-700 rounded-xl px-3.5 py-2 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
                  />
                </div>

                {/* Footer Buttons */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setShowNewOrderModal(false)}
                    className="px-4 py-2 bg-stone-800 hover:bg-stone-700 text-stone-300 rounded-xl text-xs font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={selectedItems.length === 0}
                    className="px-5 py-2 bg-amber-600 hover:bg-amber-500 disabled:opacity-50 text-stone-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-md"
                  >
                    <Check className="w-4 h-4" />
                    <span>Punch to Queue (${calculateTotal().toFixed(2)})</span>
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

// Reusable Barista Ticket Card
interface OrderTicketCardProps {
  order: Order;
  onNext: () => void;
  onCancel: () => void;
  nextLabel: string;
  nextColor: string;
}

const OrderTicketCard: React.FC<OrderTicketCardProps> = ({
  order,
  onNext,
  onCancel,
  nextLabel,
  nextColor,
}) => {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-stone-950 border border-stone-800 rounded-xl p-3.5 shadow-md flex flex-col justify-between space-y-3 relative group hover:border-stone-700 transition-all"
    >
      <div>
        {/* Ticket Header */}
        <div className="flex items-start justify-between gap-2 border-b border-stone-800/80 pb-2 mb-2">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-amber-400">#{order.orderNumber}</span>
              <span className="text-xs font-bold text-stone-100 truncate max-w-[130px]">
                {order.customerName}
              </span>
            </div>
            <div className="flex items-center gap-1 text-[10px] text-stone-400 mt-0.5">
              <Clock className="w-3 h-3 text-stone-500" />
              <span>{order.createdAt}</span>
              {order.source === 'voice_copilot' && (
                <span className="ml-1 inline-flex items-center gap-0.5 text-amber-400 font-semibold">
                  <Radio className="w-2.5 h-2.5 animate-pulse" /> Voice
                </span>
              )}
            </div>
          </div>
          <span className="text-xs font-bold text-stone-300">${order.total.toFixed(2)}</span>
        </div>

        {/* Item List */}
        <div className="space-y-1.5">
          {order.items.map((item, idx) => (
            <div key={idx} className="text-xs">
              <div className="flex items-center justify-between font-medium text-stone-200">
                <span>{item.name}</span>
                <span className="text-[10px] text-stone-400">{item.size}</span>
              </div>
              {(item.milk || item.syrup || item.customNotes) && (
                <div className="text-[10px] text-amber-300/90 pl-1 border-l-2 border-amber-600/60 mt-0.5">
                  {[item.milk, item.syrup, item.customNotes].filter(Boolean).join(' • ')}
                </div>
              )}
            </div>
          ))}
        </div>

        {order.notes && (
          <div className="mt-2 text-[11px] bg-stone-900/90 text-stone-400 italic p-1.5 rounded border border-stone-800">
            "{order.notes}"
          </div>
        )}
      </div>

      {/* Footer Action */}
      <div className="flex items-center justify-between gap-2 pt-1 border-t border-stone-800/80">
        <button
          onClick={onCancel}
          className="p-1 text-stone-500 hover:text-red-400 transition-colors"
          title="Cancel/Void ticket"
        >
          <Trash2 className="w-3.5 h-3.5" />
        </button>

        <button
          onClick={onNext}
          className={`flex-1 py-1.5 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 shadow-sm ${nextColor}`}
        >
          <span>{nextLabel}</span>
        </button>
      </div>
    </motion.div>
  );
};
