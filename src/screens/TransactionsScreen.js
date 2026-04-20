// src/screens/TransactionsScreen.js
import React, { useState, useMemo } from 'react';
import { View, Text, FlatList, TouchableOpacity, TextInput, Alert } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { C, TOP, fmt, dateLabel } from '../theme';
import { useApp } from '../context/AppContext';
import { BottomNav } from '../components';

export default function TransactionsScreen({ nav }) {
  const { transactions, deleteTransaction } = useApp();
  const [q, setQ] = useState('');

  const groups = useMemo(() => {
    const filtered = transactions.filter(t =>
      t.name.toLowerCase().includes(q.toLowerCase()) ||
      t.cat.toLowerCase().includes(q.toLowerCase())
    );
    const map = {};
    filtered.forEach(t => {
      if (!map[t.date]) map[t.date] = [];
      map[t.date].push(t);
    });
    // Sort dates descending
    return Object.entries(map)
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([date, items]) => ({ date, items }));
  }, [q, transactions]);

  const handleDelete = (tx) => {
    Alert.alert(
      'Xoá giao dịch',
      `Bạn có chắc muốn xoá "${tx.name}"?`,
      [
        { text: 'Huỷ', style: 'cancel' },
        { text: 'Xoá', style: 'destructive', onPress: () => deleteTransaction(tx.id) },
      ]
    );
  };

  return (
    <View style={{ flex:1, backgroundColor:'#f8f7f4' }}>
      <ExpoStatusBar style="dark" />

      {/* TOPBAR */}
      <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingHorizontal:20, paddingTop:TOP, paddingBottom:8 }}>
        <Text style={{ fontSize:24, fontWeight:'800', color:'#0d0d0d' }}>Giao dịch</Text>
        <TouchableOpacity
          style={{ width:36, height:36, borderRadius:11, backgroundColor:'#0d0d0d', justifyContent:'center', alignItems:'center' }}
          onPress={() => nav('add')}
          activeOpacity={0.8}
        >
          <Text style={{ color:'#fff', fontSize:20, lineHeight:24 }}>+</Text>
        </TouchableOpacity>
      </View>

      {/* SEARCH BAR */}
      <View style={{ flexDirection:'row', alignItems:'center', gap:10, backgroundColor:'#fff', borderRadius:13, paddingHorizontal:14, paddingVertical:11, marginHorizontal:20, marginBottom:14, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.06, shadowRadius:6, elevation:2 }}>
        <Text style={{ fontSize:14, color:'#bbb' }}>🔍</Text>
        <TextInput
          style={{ flex:1, fontSize:13, color:'#0d0d0d' }}
          placeholder="Tìm kiếm giao dịch..."
          placeholderTextColor="#bbb"
          value={q}
          onChangeText={setQ}
        />
        {q.length > 0 && (
          <TouchableOpacity onPress={() => setQ('')}>
            <Text style={{ color:'#bbb' }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* SUMMARY BADGE */}
      <View style={{ paddingHorizontal:20, marginBottom:12, flexDirection:'row', gap:8 }}>
        <View style={{ backgroundColor:'#0d0d0d', borderRadius:99, paddingHorizontal:12, paddingVertical:4 }}>
          <Text style={{ color:'#f5f0e8', fontSize:9, fontWeight:'700', letterSpacing:1.5 }}>
            {transactions.length} GIAO DỊCH
          </Text>
        </View>
      </View>

      {/* LIST */}
      <FlatList
        data={groups}
        keyExtractor={g => g.date}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal:20, paddingBottom:100 }}
        ListEmptyComponent={
          <View style={{ alignItems:'center', paddingTop:60 }}>
            <Text style={{ fontSize:36, marginBottom:12 }}>🔍</Text>
            <Text style={{ color:'#8a8070', fontSize:13 }}>Không tìm thấy giao dịch</Text>
          </View>
        }
        renderItem={({ item: group }) => (
          <View style={{ marginBottom:20 }}>
            <Text style={{ color:'#8a8070', fontSize:10, fontWeight:'600', letterSpacing:1, marginBottom:8 }}>
              {dateLabel(group.date).toUpperCase()}
            </Text>
            {group.items.map(tx => (
              <TouchableOpacity
                key={tx.id}
                style={{ flexDirection:'row', alignItems:'center', gap:11, backgroundColor:'#fff', borderRadius:14, padding:12, marginBottom:8, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.04, shadowRadius:6, elevation:1 }}
                activeOpacity={0.75}
                onLongPress={() => handleDelete(tx)}
                onPress={() => Alert.alert(
                  tx.name,
                  `Danh mục: ${tx.cat}\nSố tiền: ${tx.amt>0?'+':'−'}${fmt(tx.amt)}\nThời gian: ${dateLabel(tx.date)}, ${tx.time}\n\nGiữ để xoá giao dịch`
                )}
              >
                <View style={{ width:40, height:40, borderRadius:13, backgroundColor:tx.bg || '#f0f0f0', justifyContent:'center', alignItems:'center' }}>
                  <Text style={{ fontSize:18 }}>{tx.icon}</Text>
                </View>
                <View style={{ flex:1, minWidth:0 }}>
                  <Text style={{ fontSize:13, fontWeight:'600', color:'#0d0d0d' }} numberOfLines={1}>{tx.name}</Text>
                  <Text style={{ color:'#8a8070', fontSize:10, marginTop:1 }}>{tx.cat}</Text>
                </View>
                <View style={{ alignItems:'flex-end' }}>
                  <Text style={{ fontSize:13, fontWeight:'700', color: tx.amt<0?'#ff5c35':'#10b981' }}>
                    {tx.amt > 0 ? '+' : '−'}{fmt(tx.amt)}
                  </Text>
                  <Text style={{ color:'#bbb', fontSize:10, marginTop:1 }}>{tx.time}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}
      />

      {/* FAB */}
      <TouchableOpacity
        style={{ position:'absolute', bottom:90, alignSelf:'center', width:54, height:54, borderRadius:27, backgroundColor:'#ff5c35', justifyContent:'center', alignItems:'center', shadowColor:'#ff5c35', shadowOffset:{width:0,height:8}, shadowOpacity:0.4, shadowRadius:16, elevation:10 }}
        onPress={() => nav('add')}
        activeOpacity={0.85}
      >
        <Text style={{ color:'#fff', fontSize:28, lineHeight:32 }}>+</Text>
      </TouchableOpacity>

      <BottomNav active="transactions" onPress={nav} />
    </View>
  );
}
