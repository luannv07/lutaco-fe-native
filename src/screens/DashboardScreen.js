// src/screens/DashboardScreen.js
import React from 'react';
import { View, Text, ScrollView, TouchableOpacity } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { C, TOP, fmt, dateLabel } from '../theme';
import { useApp } from '../context/AppContext';
import { BottomNav } from '../components';

export default function DashboardScreen({ nav }) {
  const { transactions, stats, user } = useApp();

  // Latest 3 transactions
  const recent = transactions.slice(0, 3);

  return (
    <View style={{ flex:1, backgroundColor:'#0d0d0d' }}>
      <ExpoStatusBar style="light" />

      {/* STATUS ROW */}
      <View style={{ flexDirection:'row', justifyContent:'space-between', paddingHorizontal:22, paddingTop:TOP, paddingBottom:6 }}>
        <Text style={{ color:'#f5f0e8', fontSize:13, fontWeight:'500' }}>9:41</Text>
        <View style={{ flexDirection:'row', gap:5 }}>
          {[0,1,2].map(i => (
            <View key={i} style={{ width:5, height:5, borderRadius:99, backgroundColor:'#f5f0e8', opacity:i===2?0.3:1 }} />
          ))}
        </View>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingHorizontal:20, paddingBottom:20 }}>

        {/* GREETING */}
        <Text style={{ color:'#888', fontSize:13, marginBottom:2 }}>Xin chào, 👋</Text>
        <Text style={{ color:'#f5f0e8', fontSize:20, fontWeight:'700', marginBottom:20 }}>
          {user?.name || 'Admin'}
        </Text>

        {/* BALANCE CARD */}
        <TouchableOpacity
          style={{ backgroundColor:'#ff5c35', borderRadius:22, padding:22, marginBottom:24, overflow:'hidden', shadowColor:'#ff5c35', shadowOffset:{width:0,height:8}, shadowOpacity:0.35, shadowRadius:16, elevation:10 }}
          activeOpacity={0.92}
          onPress={() => nav('statistics')}
        >
          <View style={{ position:'absolute', width:180, height:180, borderRadius:90, backgroundColor:'rgba(255,255,255,0.08)', top:-50, right:-50 }} />
          <View style={{ position:'absolute', width:100, height:100, borderRadius:50,  backgroundColor:'rgba(255,255,255,0.05)', bottom:-30, left:30 }} />
          <Text style={{ color:'rgba(255,255,255,0.75)', fontSize:12, marginBottom:6 }}>Số dư hiện tại</Text>
          <Text style={{ color:'#fff', fontSize:32, fontWeight:'800', letterSpacing:-1, marginBottom:18 }}>
            {fmt(stats.balance)}
          </Text>
          <View style={{ flexDirection:'row', justifyContent:'space-between' }}>
            <View>
              <Text style={{ color:'rgba(255,255,255,0.65)', fontSize:11 }}>↑ Thu nhập</Text>
              <Text style={{ color:'#fff', fontWeight:'600', fontSize:14, marginTop:3 }}>{fmt(stats.thu)}</Text>
            </View>
            <View style={{ alignItems:'flex-end' }}>
              <Text style={{ color:'rgba(255,255,255,0.65)', fontSize:11 }}>↓ Chi tiêu</Text>
              <Text style={{ color:'#fff', fontWeight:'600', fontSize:14, marginTop:3 }}>{fmt(stats.chi)}</Text>
            </View>
          </View>
        </TouchableOpacity>

        {/* QUICK ADD */}
        <TouchableOpacity
          style={{ backgroundColor:'#1a1a1a', borderRadius:16, padding:14, flexDirection:'row', alignItems:'center', justifyContent:'center', gap:10, marginBottom:24, borderWidth:1, borderColor:'#2a2a2a', borderStyle:'dashed' }}
          onPress={() => nav('add')}
          activeOpacity={0.75}
        >
          <View style={{ width:30, height:30, borderRadius:10, backgroundColor:'#ff5c35', justifyContent:'center', alignItems:'center' }}>
            <Text style={{ color:'#fff', fontSize:18, lineHeight:22 }}>+</Text>
          </View>
          <Text style={{ color:'#888', fontSize:14, fontWeight:'500' }}>Thêm giao dịch mới</Text>
        </TouchableOpacity>

        {/* SECTION TITLE */}
        <Text style={{ color:'#555', fontSize:10, fontWeight:'700', letterSpacing:2, marginBottom:12 }}>GIAO DỊCH GẦN ĐÂY</Text>

        {/* TRANSACTION LIST */}
        {recent.length === 0 ? (
          <View style={{ alignItems:'center', paddingVertical:30 }}>
            <Text style={{ fontSize:32, marginBottom:8 }}>💸</Text>
            <Text style={{ color:'#555', fontSize:13 }}>Chưa có giao dịch nào</Text>
          </View>
        ) : (
          recent.map(tx => (
            <TouchableOpacity
              key={tx.id}
              style={{ backgroundColor:'#1a1a1a', borderRadius:16, padding:13, flexDirection:'row', alignItems:'center', gap:12, marginBottom:9 }}
              activeOpacity={0.75}
              onPress={() => nav('transactions')}
            >
              <View style={{ width:40, height:40, borderRadius:12, backgroundColor:'#252525', justifyContent:'center', alignItems:'center' }}>
                <Text style={{ fontSize:18 }}>{tx.icon}</Text>
              </View>
              <View style={{ flex:1 }}>
                <Text style={{ color:'#f5f0e8', fontSize:13, fontWeight:'500' }}>{tx.name}</Text>
                <Text style={{ color:'#555', fontSize:11, marginTop:1 }}>
                  {dateLabel(tx.date)}, {tx.time}
                </Text>
              </View>
              <Text style={{ fontSize:14, fontWeight:'700', color: tx.amt < 0 ? '#ff5c35' : '#10b981' }}>
                {tx.amt > 0 ? '+' : '−'}{fmt(tx.amt)}
              </Text>
            </TouchableOpacity>
          ))
        )}

        {transactions.length > 3 && (
          <TouchableOpacity
            style={{ alignItems:'center', paddingVertical:12 }}
            onPress={() => nav('transactions')}
            activeOpacity={0.7}
          >
            <Text style={{ color:'#ff5c35', fontSize:13, fontWeight:'600' }}>Xem tất cả →</Text>
          </TouchableOpacity>
        )}

      </ScrollView>

      <BottomNav active="dashboard" onPress={nav} />
    </View>
  );
}
