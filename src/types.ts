export type OrderStatus = 'pending' | 'brewing' | 'ready' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  name: string;
  price: number;
  size: '8oz' | '12oz' | '16oz' | 'Standard';
  milk?: string;
  syrup?: string;
  customNotes?: string;
  category: 'espresso' | 'filter' | 'cold_brew' | 'tea' | 'pastry' | 'seasonal';
}

export interface Order {
  id: string;
  orderNumber: number;
  customerName: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  createdAt: string;
  notes?: string;
  source: 'pos' | 'voice_copilot' | 'mobile_order';
  elapsedMinutes?: number;
}

export interface CoffeeBean {
  id: string;
  name: string;
  origin: string;
  region: string;
  process: 'Washed' | 'Natural' | 'Honey' | 'Anaerobic';
  roastLevel: 'Light' | 'Medium-Light' | 'Medium' | 'Medium-Dark';
  roastDate: string;
  altitude: string;
  variety: string;
  tastingNotes: string[];
  stockKg: number;
  minStockKg: number;
  costPerKg: number;
  supplier: string;
}

export interface InventorySupply {
  id: string;
  name: string;
  category: 'milk' | 'syrup' | 'cups' | 'cleaning' | 'food';
  currentStock: number;
  unit: string;
  minThreshold: number;
  costPerUnit: number;
  reorderQuantity: number;
}

export interface DialInRecipe {
  id: string;
  coffeeBeanId: string;
  coffeeName: string;
  method: 'Espresso' | 'Pourover Chemex' | 'V60' | 'Aeropress' | 'Batch Brew' | 'Cold Drip';
  doseGrams: number;
  yieldGrams: number;
  timeSeconds: number;
  waterTempCelsius: number;
  grindSize: string; // e.g. "EK43 #3.2" or "Mythos 1.8"
  ratio: string;
  flavorProfile: string[];
  dialedInBy: string;
  updatedAt: string;
  notes: string;
}

export interface StaffShift {
  id: string;
  name: string;
  role: 'Head Barista' | 'Barista' | 'Shift Lead' | 'Roaster';
  avatar: string;
  startTime: string;
  endTime: string;
  status: 'on_shift' | 'upcoming' | 'completed';
  ordersProcessed: number;
}

export interface SalesSummary {
  todayRevenue: number;
  ordersCount: number;
  averageTicket: number;
  topSellers: { name: string; count: number; revenue: number }[];
  hourlyRush: { hour: string; orders: number; revenue: number }[];
  cogsPercentage: number;
}

export interface LiveVoiceState {
  isConnected: boolean;
  isListening: boolean;
  isSpeaking: boolean;
  isConnecting: boolean;
  volumeLevel: number;
  transcript: { sender: 'user' | 'assistant'; text: string; timestamp: string }[];
  lastAction?: string;
  error?: string | null;
}
