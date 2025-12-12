import { Zone, Preset, Category, Shop } from './types';

export const DEFAULT_SHOPS: Shop[] = [
  { id: 'basseynaya_20', name: 'Бассейная 20', address: 'Санкт-Петербург, ул. Бассейная, д. 20', password: '0000' },
  { id: 'nevsky_100', name: 'Невский 100', address: 'Санкт-Петербург, пр. Невский, д. 100', password: '0000' },
  { id: 'sadovaya_12', name: 'Садовая 12', address: 'Санкт-Петербург, ул. Садовая, д. 12', password: '0000' },
];

export const DEFAULT_ZONES: Zone[] = [
  { id: 'fridge', label: 'Холодильник', emoji: '❄️', colorBg: 'bg-blue-100', colorText: 'text-blue-800', isSystem: true },
  { id: 'storage', label: 'Зона хранения', emoji: '📦', colorBg: 'bg-slate-100', colorText: 'text-slate-800', isSystem: true },
  { id: 'display', label: 'Выкладка', emoji: '🥐', colorBg: 'bg-amber-100', colorText: 'text-amber-800', isSystem: true },
];

export const DEFAULT_CATEGORIES: Category[] = [
  { id: 'milk', label: 'Молоко', isSystem: true },
  { id: 'frozen', label: 'Заморозка', isSystem: true },
  { id: 'storage_items', label: 'Склад', isSystem: true },
  { id: 'household', label: 'Хозтовары', isSystem: true },
  { id: 'syrups', label: 'Сиропы', isSystem: true },
  { id: 'desserts', label: 'Десерты', isSystem: true },
];

export const ZONE_COLORS = [
  { bg: 'bg-slate-100', text: 'text-slate-800', label: 'Серый' },
  { bg: 'bg-red-100', text: 'text-red-800', label: 'Красный' },
  { bg: 'bg-orange-100', text: 'text-orange-800', label: 'Оранжевый' },
  { bg: 'bg-amber-100', text: 'text-amber-800', label: 'Желтый' },
  { bg: 'bg-green-100', text: 'text-green-800', label: 'Зеленый' },
  { bg: 'bg-emerald-100', text: 'text-emerald-800', label: 'Изумруд' },
  { bg: 'bg-teal-100', text: 'text-teal-800', label: 'Бирюза' },
  { bg: 'bg-cyan-100', text: 'text-cyan-800', label: 'Голубой' },
  { bg: 'bg-blue-100', text: 'text-blue-800', label: 'Синий' },
  { bg: 'bg-indigo-100', text: 'text-indigo-800', label: 'Индиго' },
  { bg: 'bg-violet-100', text: 'text-violet-800', label: 'Фиолетовый' },
  { bg: 'bg-purple-100', text: 'text-purple-800', label: 'Пурпур' },
  { bg: 'bg-fuchsia-100', text: 'text-fuchsia-800', label: 'Фуксия' },
  { bg: 'bg-pink-100', text: 'text-pink-800', label: 'Розовый' },
  { bg: 'bg-rose-100', text: 'text-rose-800', label: 'Алый' },
];

export const QUICK_PRESETS: Preset[] = [
  { id: 'milk_open', name: 'Молоко (Открытое)', hoursToAdd: 24, defaultLocation: 'fridge', category: 'Молоко' },
  { id: 'cream_open', name: 'Сливки (Открытые)', hoursToAdd: 24, defaultLocation: 'fridge', category: 'Молоко' },
  { id: 'alt_milk', name: 'Альт. молоко (Откр)', hoursToAdd: 72, defaultLocation: 'fridge', category: 'Молоко' },
  { id: 'sandwich', name: 'Сэндвич', hoursToAdd: 48, defaultLocation: 'fridge', category: 'Еда' },
  { id: 'dessert', name: 'Десерт', hoursToAdd: 72, defaultLocation: 'display', category: 'Десерты' },
  { id: 'syrup', name: 'Сироп (Склад)', hoursToAdd: 8760, defaultLocation: 'storage', category: 'Сиропы' }, 
];
