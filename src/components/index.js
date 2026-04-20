// src/components/index.js
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Platform } from 'react-native';
import { C } from '../theme';

// ─── PROGRESS BAR ─────────────────────────────────────────────────────────────
export function ProgressBar({ pct, color, h = 6, track = '#f0f0f0' }) {
  return (
    <View style={{ height: h, backgroundColor: track, borderRadius: 99, overflow: 'hidden' }}>
      <View style={{
        width: `${Math.min(pct, 100)}%`,
        height: '100%',
        backgroundColor: color,
        borderRadius: 99,
      }} />
    </View>
  );
}

// ─── BOTTOM NAV CONFIG ─────────────────────────────────────────────────────────
const TABS = [
  { key:'dashboard',    icon:'🏠', lbl:'TỔNG QUAN' },
  { key:'statistics',   icon:'📊', lbl:'THỐNG KÊ'  },
  { key:'transactions', icon:'📋', lbl:'GIAO DỊCH' },
  { key:'budget',       icon:'💳', lbl:'NGÂN SÁCH' },
  { key:'profile',      icon:'👤', lbl:'HỒ SƠ'     },
];

const NAV_BG = {
  dashboard:    '#0d0d0d',
  statistics:   '#0f172a',
  transactions: '#f8f7f4',
  budget:       '#ffffff',
  profile:      '#f5f0e8',
};
const NAV_BORDER = {
  dashboard:    '#2a2a2a',
  statistics:   '#1e293b',
  transactions: '#ece9e4',
  budget:       '#f0ede8',
  profile:      '#e0d8c8',
};
const NAV_ACCENT = {
  dashboard:    '#ff5c35',
  statistics:   '#3b82f6',
  transactions: '#ff5c35',
  budget:       '#ff5c35',
  profile:      '#ff5c35',
};
const NAV_LBL = {
  dashboard:    '#444',
  statistics:   '#334155',
  transactions: '#8a8070',
  budget:       '#8a8070',
  profile:      '#8a8070',
};

// ─── BOTTOM NAV ────────────────────────────────────────────────────────────────
export function BottomNav({ active, onPress }) {
  return (
    <View style={[
      styles.nav,
      {
        backgroundColor: NAV_BG[active]    || '#0d0d0d',
        borderTopColor:  NAV_BORDER[active] || '#2a2a2a',
      },
    ]}>
      {TABS.map(t => {
        const on     = t.key === active;
        const accent = NAV_ACCENT[active] || '#ff5c35';
        return (
          <TouchableOpacity
            key={t.key}
            style={styles.item}
            onPress={() => onPress(t.key)}
            activeOpacity={0.7}
          >
            <View style={[styles.icon, on && { backgroundColor: accent }]}>
              <Text style={{ fontSize: 15 }}>{t.icon}</Text>
            </View>
            <Text style={[
              styles.lbl,
              { color: on ? accent : NAV_LBL[active] || '#555' },
            ]}>
              {t.lbl}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav:  {
    flexDirection: 'row',
    borderTopWidth: 1,
    paddingTop: 10,
    paddingBottom: Platform.OS === 'ios' ? 28 : 12,
  },
  item: { flex:1, alignItems:'center', gap:3 },
  icon: { width:32, height:32, borderRadius:10, justifyContent:'center', alignItems:'center' },
  lbl:  { fontSize:8, fontWeight:'600', letterSpacing:0.3 },
});
