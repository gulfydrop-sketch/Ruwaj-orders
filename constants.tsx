import { OrderStats, ChartDataPoint, StatConfig, StatKey } from './types';
import { 
  Package, 
  Clock, 
  CheckCircle2, 
  Truck, 
  MapPin, 
  RotateCcw, 
  XCircle, 
  UserCheck, 
  Copy, 
  PhoneOff, 
  HelpCircle 
} from 'lucide-react';
import React from 'react';

// --- IMPORTANT: PASTE YOUR PUBLISHED GOOGLE SHEET CSV LINK HERE ---
// This will make the data visible to EVERYONE who visits the site.
export const GOOGLE_SHEET_URL: string = "https://docs.google.com/spreadsheets/d/e/2PACX-1vT_5PdX9dIufWyOzIznciWr5VMlChMh_J2bJJRYO6Y7Kv1QuneVIiwkIgDZX7itU0psskUzWfWUbUWc/pub?gid=35687306&single=true&output=csv"; 

export const INITIAL_STATS: OrderStats = {
  totalOrders: 1245,
  confirmationPending: 45,
  confirmed: 850,
  dispatched: 620,
  deliveryInProgress: 120,
  returned: 35,
  cancelledByCS: 15,
  delivered: 450,
  duplicate: 12,
  invalidNumber: 8,
  noAnswer: 24,
};

export const INITIAL_CHART_DATA: ChartDataPoint[] = [
  { day: 'Mon', totalOrders: 120, confirmationPending: 10, confirmed: 80, dispatched: 60, deliveryInProgress: 15, returned: 2, cancelledByCS: 1, delivered: 40, duplicate: 1, invalidNumber: 0, noAnswer: 2 },
  { day: 'Tue', totalOrders: 145, confirmationPending: 12, confirmed: 95, dispatched: 70, deliveryInProgress: 20, returned: 3, cancelledByCS: 2, delivered: 50, duplicate: 0, invalidNumber: 1, noAnswer: 3 },
  { day: 'Wed', totalOrders: 132, confirmationPending: 8, confirmed: 85, dispatched: 65, deliveryInProgress: 18, returned: 4, cancelledByCS: 1, delivered: 45, duplicate: 2, invalidNumber: 0, noAnswer: 1 },
  { day: 'Thu', totalOrders: 190, confirmationPending: 15, confirmed: 120, dispatched: 90, deliveryInProgress: 25, returned: 5, cancelledByCS: 3, delivered: 60, duplicate: 1, invalidNumber: 1, noAnswer: 4 },
  { day: 'Fri', totalOrders: 210, confirmationPending: 20, confirmed: 140, dispatched: 110, deliveryInProgress: 30, returned: 6, cancelledByCS: 2, delivered: 70, duplicate: 3, invalidNumber: 2, noAnswer: 5 },
  { day: 'Sat', totalOrders: 175, confirmationPending: 18, confirmed: 115, dispatched: 85, deliveryInProgress: 22, returned: 4, cancelledByCS: 2, delivered: 55, duplicate: 1, invalidNumber: 1, noAnswer: 3 },
  { day: 'Sun', totalOrders: 150, confirmationPending: 14, confirmed: 90, dispatched: 75, deliveryInProgress: 18, returned: 3, cancelledByCS: 1, delivered: 48, duplicate: 0, invalidNumber: 0, noAnswer: 2 },
];

// Mapping StatKey to Hex colors for Recharts
export const CHART_COLORS: Record<StatKey, string> = {
  totalOrders: '#1d4ed8',        // blue-700
  confirmationPending: '#b45309', // amber-700
  confirmed: '#4338ca',          // indigo-700
  dispatched: '#7e22ce',         // purple-700
  deliveryInProgress: '#0369a1', // sky-700
  returned: '#be123c',           // rose-700
  cancelledByCS: '#b91c1c',      // red-700
  delivered: '#047857',          // emerald-700
  duplicate: '#4b5563',          // gray-600
  invalidNumber: '#c2410c',      // orange-700
  noAnswer: '#57534e',           // stone-600
};

export const STAT_CARDS_CONFIG: StatConfig[] = [
  { 
    key: 'totalOrders', 
    label: 'Total Orders', 
    colorBg: 'bg-blue-50', 
    colorText: 'text-blue-700',
    icon: <Package className="w-5 h-5" />
  },
  { 
    key: 'confirmationPending', 
    label: 'Confirmation Pending', 
    colorBg: 'bg-amber-50', 
    colorText: 'text-amber-700',
    icon: <Clock className="w-5 h-5" />
  },
  { 
    key: 'confirmed', 
    label: 'Confirmed', 
    colorBg: 'bg-indigo-50', 
    colorText: 'text-indigo-700',
    icon: <CheckCircle2 className="w-5 h-5" />
  },
  { 
    key: 'dispatched', 
    label: 'Dispatched', 
    colorBg: 'bg-purple-50', 
    colorText: 'text-purple-700',
    icon: <Truck className="w-5 h-5" />
  },
  { 
    key: 'deliveryInProgress', 
    label: 'Delivery In Progress', 
    colorBg: 'bg-sky-50', 
    colorText: 'text-sky-700',
    icon: <MapPin className="w-5 h-5" />
  },
  { 
    key: 'returned', 
    label: 'Returned', 
    colorBg: 'bg-rose-50', 
    colorText: 'text-rose-700',
    icon: <RotateCcw className="w-5 h-5" />
  },
  { 
    key: 'cancelledByCS', 
    label: 'Cancelled by CS', 
    colorBg: 'bg-red-50', 
    colorText: 'text-red-700',
    icon: <XCircle className="w-5 h-5" />
  },
  { 
    key: 'delivered', 
    label: 'Delivered', 
    colorBg: 'bg-emerald-50', 
    colorText: 'text-emerald-700',
    icon: <UserCheck className="w-5 h-5" />
  },
  { 
    key: 'duplicate', 
    label: 'Duplicate', 
    colorBg: 'bg-gray-100', 
    colorText: 'text-gray-600',
    icon: <Copy className="w-5 h-5" />
  },
  { 
    key: 'invalidNumber', 
    label: 'Invalid Number', 
    colorBg: 'bg-orange-50', 
    colorText: 'text-orange-700',
    icon: <HelpCircle className="w-5 h-5" />
  },
  { 
    key: 'noAnswer', 
    label: 'No Answer', 
    colorBg: 'bg-stone-50', 
    colorText: 'text-stone-600',
    icon: <PhoneOff className="w-5 h-5" />
  },
];