import React from 'react';

export interface OrderStats {
  totalOrders: number;
  confirmationPending: number;
  confirmed: number;
  dispatched: number;
  deliveryInProgress: number;
  returned: number;
  cancelledByCS: number;
  delivered: number;
  duplicate: number;
  invalidNumber: number;
  noAnswer: number;
}

export interface ChartDataPoint extends OrderStats {
  day: string;
}

export type StatKey = keyof OrderStats;

export interface StatConfig {
  key: StatKey;
  label: string;
  colorBg: string; // Tailwind class for background
  colorText: string; // Tailwind class for text
  icon?: React.ReactNode;
}