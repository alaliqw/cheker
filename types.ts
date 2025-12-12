export type LocationType = string;

export interface Zone {
  id: string;
  label: string;
  emoji: string;
  colorBg: string;
  colorText: string;
  isSystem?: boolean;
}

export interface Category {
  id: string;
  label: string;
  isSystem?: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: string;
  location: LocationType;
  addedAt: number;
  expiresAt: number;
  quantity: number;
  unit: string;
  isDefrosted?: boolean;
}

export interface User {
  id: string;
  name: string;
  pin: string; // Simple PIN for auth
  role: 'barista' | 'manager';
}

export interface Shop {
  id: string;
  name: string;
  address: string;
  password?: string;
}

export interface Task {
  id: string;
  text: string;
  isCompleted: boolean;
  date: string; // YYYY-MM-DD
  createdAt: number;
  createdBy: string;
}

export interface Note {
  id: string;
  text: string;
  date: string; // YYYY-MM-DD
  createdAt: number;
  createdBy: string;
}

export interface LogEntry {
  id: string;
  productName: string;
  category: string;
  location: LocationType;
  locationName?: string;
  reason: 'manual' | 'expired' | 'audit' | 'task' | 'note';
  removedAt: number;
  addedAt: number;
  isDefrosted?: boolean;
  // Audit fields
  userId: string;
  userName: string;
  actionDetails?: string; // Extra details for tasks/notes
}

export interface Preset {
  id: string;
  name: string;
  hoursToAdd: number;
  defaultLocation: LocationType;
  category: string;
}

export type Tab = 'dashboard' | 'inventory' | 'add' | 'audit' | 'history' | 'zones' | 'planner';
