// src/data/index.js
// Static constants only – live data lives in AppContext

export const WEEKS = [
  { l:'T1', thu:72, chi:22 },
  { l:'T2', thu:50, chi:38 },
  { l:'T3', thu:78, chi:30 },
  { l:'T4', thu:55, chi:44 },
];

export const DONUT_COLORS = {
  'Ăn uống':  '#ff5c35',
  'Di chuyển':'#3b82f6',
  'Mua sắm':  '#f59e0b',
  'Nhà ở':    '#10b981',
  'Y tế':     '#a855f7',
  'Giải trí': '#ec4899',
  'Thu nhập': '#10b981',
  'Khác':     '#475569',
};

export const CATS = [
  { label:'🍜 Ăn uống',  cat:'Ăn uống',  icon:'🍜', bg:'#fff3ee' },
  { label:'🚌 Di chuyển',cat:'Di chuyển', icon:'🚌', bg:'#eef3ff' },
  { label:'🏠 Nhà ở',    cat:'Nhà ở',    icon:'🏠', bg:'#eefaf5' },
  { label:'🛒 Mua sắm',  cat:'Mua sắm',  icon:'🛒', bg:'#fef9ee' },
  { label:'💊 Y tế',     cat:'Y tế',     icon:'💊', bg:'#fceeff' },
  { label:'🎬 Giải trí', cat:'Giải trí', icon:'🎬', bg:'#f5eeff' },
  { label:'💼 Thu nhập', cat:'Thu nhập', icon:'💼', bg:'#eefaf5' },
  { label:'📦 Khác',     cat:'Khác',     icon:'📦', bg:'#f0f0f0' },
];

export const NUMPAD_KEYS = [
  ['1','2','3'],
  ['4','5','6'],
  ['7','8','9'],
  ['000','0','⌫'],
];
