import React, { useState, useCallback } from 'react';
import {
  initialBeans,
  initialSupplies,
  initialRecipes,
  initialOrders,
  initialSales,
} from './data/initialData';
import { Order, OrderStatus, CoffeeBean, InventorySupply, DialInRecipe } from './types';
import { useLiveVoice } from './hooks/useLiveVoice';
import { Header } from './components/Header';
import { OrderKDS } from './components/OrderKDS';
import { LiveVoiceWidget } from './components/LiveVoiceWidget';
import { BeanCellarInventory } from './components/BeanCellarInventory';
import { DialInLab } from './components/DialInLab';
import { SeasonalCreator } from './components/SeasonalCreator';
import { SalesAnalytics } from './components/SalesAnalytics';
import { Radio, Sparkles, Volume2, CheckCircle2, Mic } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('kds');
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [beans, setBeans] = useState<CoffeeBean[]>(initialBeans);
  const [supplies, setSupplies] = useState<InventorySupply[]>(initialSupplies);
  const [recipes, setRecipes] = useState<DialInRecipe[]>(initialRecipes);
  const [sales, setSales] = useState(initialSales);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Voice callback when order is created via speech in Live API
  const handleVoiceOrderCreated = useCallback(
    (orderData: { customerName: string; items: string[]; notes?: string }) => {
      const orderNumber = 100 + orders.length + 1;
      const newItems = orderData.items.map((itemName, idx) => ({
        id: `voice-it-${Date.now()}-${idx}`,
        name: itemName,
        price: 5.75,
        size: '12oz' as const,
        category: 'espresso' as const,
      }));

      const total = newItems.reduce((s, it) => s + it.price, 0);

      const newOrder: Order = {
        id: `ord-${Date.now()}`,
        orderNumber,
        customerName: orderData.customerName || 'Spoken Customer',
        items: newItems,
        total,
        status: 'pending',
        createdAt: 'Just now',
        source: 'voice_copilot',
        notes: orderData.notes || 'Voice order via Gemini Live API',
        elapsedMinutes: 0,
      };

      setOrders((prev) => [newOrder, ...prev]);
      setSales((prev) => ({
        ...prev,
        todayRevenue: prev.todayRevenue + total,
        ordersCount: prev.ordersCount + 1,
        averageTicket: Number(((prev.todayRevenue + total) / (prev.ordersCount + 1)).toFixed(2)),
      }));

      showToast(`🎙️ Voice Order #${orderNumber} created for ${orderData.customerName}!`);
    },
    [orders.length]
  );

  const liveVoice = useLiveVoice({
    onOrderCreated: handleVoiceOrderCreated,
    shopContext: {
      shopName: 'Aroma & Roast Craft Coffee',
      beanOrigins: beans.map((b) => b.name),
      ordersPending: orders.filter((o) => o.status === 'pending').length,
    },
  });

  // Order state actions
  const handleUpdateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
  };

  const handleAddOrder = (newOrderData: Partial<Order>) => {
    const orderNumber = 100 + orders.length + 1;
    const order: Order = {
      id: `ord-${Date.now()}`,
      orderNumber,
      customerName: newOrderData.customerName || 'Guest',
      items: newOrderData.items || [],
      total: newOrderData.total || 0,
      status: newOrderData.status || 'pending',
      createdAt: 'Just now',
      notes: newOrderData.notes,
      source: newOrderData.source || 'pos',
      elapsedMinutes: 0,
    };

    setOrders((prev) => [order, ...prev]);
    setSales((prev) => ({
      ...prev,
      todayRevenue: prev.todayRevenue + order.total,
      ordersCount: prev.ordersCount + 1,
      averageTicket: Number(
        ((prev.todayRevenue + order.total) / (prev.ordersCount + 1)).toFixed(2)
      ),
    }));

    showToast(`Order #${orderNumber} added to live queue!`);
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
  };

  // Inventory updates
  const handleUpdateBeanStock = (id: string, newStock: number) => {
    setBeans((prev) =>
      prev.map((b) => (b.id === id ? { ...b, stockKg: newStock } : b))
    );
  };

  const handleUpdateSupplyStock = (id: string, newStock: number) => {
    setSupplies((prev) =>
      prev.map((s) => (s.id === id ? { ...s, currentStock: newStock } : s))
    );
  };

  const handleAddBean = (newBean: CoffeeBean) => {
    setBeans((prev) => [newBean, ...prev]);
    showToast(`Bean lot "${newBean.name}" logged into Cellar.`);
  };

  const handleAddRecipe = (newRecipe: DialInRecipe) => {
    setRecipes((prev) => [newRecipe, ...prev]);
  };

  const handleAddDrinkToCatalog = (drink: { name: string; price: number; category: string; size: string }) => {
    showToast(`Seasonal drink "${drink.name}" is now ready on barista terminal.`);
  };

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans selection:bg-amber-600 selection:text-stone-950">
      {/* Top Header */}
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        orders={orders}
        todayRevenue={sales.todayRevenue}
        liveVoiceState={{
          isConnected: liveVoice.isConnected,
          isListening: liveVoice.isListening,
          isSpeaking: liveVoice.isSpeaking,
          isConnecting: liveVoice.isConnecting,
        }}
        onToggleVoice={liveVoice.toggleVoiceSession}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Floating Voice Indicator Bar if connected and on other tabs */}
        {liveVoice.isConnected && activeTab !== 'voice' && (
          <div className="bg-amber-950/60 border border-amber-600/50 rounded-xl px-4 py-2 flex items-center justify-between text-xs text-amber-200 shadow-lg animate-fade-in">
            <div className="flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-red-500"></span>
              </span>
              <span className="font-semibold text-amber-100">
                Live Voice Assistant Active ({liveVoice.isSpeaking ? 'Speaking...' : liveVoice.isListening ? 'Listening for bar instructions...' : 'Ready'})
              </span>
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setActiveTab('voice')}
                className="underline hover:text-white font-medium"
              >
                Open Voice Studio
              </button>
              <button
                onClick={liveVoice.toggleVoiceSession}
                className="px-2 py-0.5 rounded bg-stone-800 hover:bg-stone-700 text-stone-300 text-[11px]"
              >
                End Call
              </button>
            </div>
          </div>
        )}

        {/* Tab Views */}
        {activeTab === 'kds' && (
          <OrderKDS
            orders={orders}
            onUpdateOrderStatus={handleUpdateOrderStatus}
            onAddOrder={handleAddOrder}
            onDeleteOrder={handleDeleteOrder}
          />
        )}

        {activeTab === 'voice' && (
          <LiveVoiceWidget
            isConnected={liveVoice.isConnected}
            isConnecting={liveVoice.isConnecting}
            isListening={liveVoice.isListening}
            isSpeaking={liveVoice.isSpeaking}
            volumeLevel={liveVoice.volumeLevel}
            transcript={liveVoice.transcript}
            lastAction={liveVoice.lastAction}
            error={liveVoice.error}
            onToggleVoice={liveVoice.toggleVoiceSession}
            onToggleMute={liveVoice.toggleMicMute}
            onSendMessage={liveVoice.sendTextMessage}
          />
        )}

        {activeTab === 'inventory' && (
          <BeanCellarInventory
            beans={beans}
            supplies={supplies}
            onUpdateBeanStock={handleUpdateBeanStock}
            onUpdateSupplyStock={handleUpdateSupplyStock}
            onAddBean={handleAddBean}
          />
        )}

        {activeTab === 'dialin' && (
          <DialInLab
            recipes={recipes}
            beans={beans}
            onAddRecipe={handleAddRecipe}
          />
        )}

        {activeTab === 'seasonal' && (
          <SeasonalCreator onAddDrinkToCatalog={handleAddDrinkToCatalog} />
        )}

        {activeTab === 'analytics' && <SalesAnalytics sales={sales} />}
      </main>

      {/* Global Toast */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: '-50%' }}
            animate={{ opacity: 1, y: 0, x: '-50%' }}
            exit={{ opacity: 0, y: 20, x: '-50%' }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-amber-600 text-stone-950 font-bold px-4 py-2.5 rounded-xl shadow-2xl text-xs flex items-center gap-2 border border-amber-400"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
