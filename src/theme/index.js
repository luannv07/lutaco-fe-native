// src/theme/index.js
import { Platform, StatusBar } from 'react-native';

export const C = {
  accent:  '#ff5c35',
  green:   '#10b981',
  blue:    '#3b82f6',
  yellow:  '#f59e0b',
  ink:     '#0d0d0d',
  cream:   '#f5f0e8',
  sand:    '#e8e0d0',
  muted:   '#8a8070',
  dark:    '#0d0d0d',
  dark1:   '#1a1a1a',
  darkBdr: '#2a2a2a',
  navy:    '#0f172a',
  navy1:   '#1e293b',
  navy2:   '#273348',
};

export const TOP = Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 10;

export const fmt = n => Math.abs(n).toLocaleString('vi-VN') + ' ₫';

// Format date object → 'YYYY-MM-DD'
export const toDateKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

// Format date key → human label
export const dateLabel = (key) => {
  const today     = toDateKey(new Date());
  const yesterday = toDateKey(new Date(Date.now() - 86400000));
  if (key === today)     return 'Hôm nay';
  if (key === yesterday) return 'Hôm qua';
  const [y, m, d] = key.split('-');
  return `${d}/${m}/${y}`;
};
