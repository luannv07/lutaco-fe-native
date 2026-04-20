// src/screens/AddTransactionScreen.js
// Thêm: chọn ví từ API — giữ nguyên 100% giao diện gốc
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { C, TOP, toDateKey } from '../theme';
import { CATS, NUMPAD_KEYS } from '../data';
import { useApp } from '../context/AppContext';

export default function AddTransactionScreen({ nav }) {
  const { addTransaction, wallets, categories } = useApp();

  const [type,     setType]     = useState('chi');
  const [amt,      setAmt]      = useState('');
  const [catObj,   setCatObj]   = useState(CATS[0]);
  const [note,     setNote]     = useState('');
  const [saving,   setSaving]   = useState(false);
  const [walletId, setWalletId] = useState(wallets[0]?.id || null);

  const handleNum = (key) => {
    if (key === '⌫') { setAmt(p => p.slice(0, -1)); return; }
    setAmt(p => {
      if (p === '' && key === '000') return p;
      const next = p + key;
      return next.length > 11 ? p : next;
    });
  };

  const display = amt ? Number(amt).toLocaleString('vi-VN') : '0';

  const save = async () => {
    if (!amt || Number(amt) === 0) {
      Alert.alert('Thông báo', 'Vui lòng nhập số tiền!');
      return;
    }
    setSaving(true);
    const now      = new Date();
    const dateKey  = toDateKey(now);
    const time     = `${String(now.getHours()).padStart(2,'0')}:${String(now.getMinutes()).padStart(2,'0')}`;
    const finalAmt = type === 'chi' ? -Number(amt) : Number(amt);

    // Tìm categoryId từ API categories theo tên cat gốc
    const apiCat   = categories.find(c =>
      c.categoryName?.toLowerCase().includes(catObj.cat.toLowerCase()) ||
      catObj.cat.toLowerCase().includes(c.categoryName?.toLowerCase())
    );

    await addTransaction({
      name:       note.trim() || catObj.cat,
      cat:        catObj.cat,
      icon:       catObj.icon,
      bg:         catObj.bg,
      amt:        finalAmt,
      date:       dateKey,
      time,
      categoryId: apiCat?.id,
      walletId:   walletId || wallets[0]?.id,
    });
    setSaving(false);

    Alert.alert(
      '✅ Đã lưu!',
      `${type === 'chi' ? 'Chi tiêu' : 'Thu nhập'}: ${Number(amt).toLocaleString('vi-VN')} ₫\nDanh mục: ${catObj.cat}`,
      [{ text: 'OK', onPress: () => nav('dashboard') }]
    );
    setAmt('');
    setNote('');
  };

  return (
    <View style={{ flex:1, backgroundColor:'#f5f0e8' }}>
      <ExpoStatusBar style="dark" />

      {/* TOPBAR */}
      <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', paddingHorizontal:20, paddingTop:TOP, paddingBottom:10 }}>
        <TouchableOpacity
          style={{ width:38, height:38, borderRadius:12, backgroundColor:'#e8e0d0', justifyContent:'center', alignItems:'center' }}
          onPress={() => nav('dashboard')}
          activeOpacity={0.7}
        >
          <Text style={{ fontSize:18, color:'#0d0d0d' }}>←</Text>
        </TouchableOpacity>
        <Text style={{ fontSize:17, fontWeight:'700', color:'#0d0d0d' }}>Giao dịch mới</Text>
        <View style={{ width:38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal:20, paddingBottom:40 }}
        keyboardShouldPersistTaps="handled"
      >

        {/* TYPE TABS */}
        <View style={{ flexDirection:'row', backgroundColor:'#e8e0d0', borderRadius:14, padding:4, marginBottom:20, gap:4 }}>
          {['chi','thu'].map(t => (
            <TouchableOpacity
              key={t}
              style={{ flex:1, paddingVertical:10, borderRadius:10, alignItems:'center',
                backgroundColor: type===t ? (t==='chi'?'#ff5c35':'#10b981') : 'transparent' }}
              onPress={() => setType(t)}
              activeOpacity={0.8}
            >
              <Text style={{ fontSize:13, fontWeight:'600', color: type===t?'#fff':'#8a8070' }}>
                {t === 'chi' ? 'Chi tiêu' : 'Thu nhập'}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* AMOUNT DISPLAY */}
        <View style={{ backgroundColor:'#fff', borderRadius:20, padding:22, marginBottom:14, alignItems:'center', shadowColor:'#000', shadowOffset:{width:0,height:2}, shadowOpacity:0.06, shadowRadius:12, elevation:3 }}>
          <Text style={{ color:'#8a8070', fontSize:12, marginBottom:8 }}>Số tiền (VNĐ)</Text>
          <Text style={{ fontSize:38, fontWeight:'800', letterSpacing:-2, color: type==='chi'?'#ff5c35':'#10b981', opacity: amt ? 1 : 0.3 }}>
            {display}
          </Text>
          <Text style={{ color:'#ccc', fontSize:11, marginTop:4 }}>₫</Text>
        </View>

        {/* NUMPAD */}
        <View style={{ marginBottom:16, gap:8 }}>
          {NUMPAD_KEYS.map((row, ri) => (
            <View key={ri} style={{ flexDirection:'row', gap:8 }}>
              {row.map(key => (
                <TouchableOpacity
                  key={key}
                  style={{ flex:1, backgroundColor:'#fff', borderRadius:14, paddingVertical:16, alignItems:'center', shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.06, shadowRadius:6, elevation:2 }}
                  onPress={() => handleNum(key)}
                  activeOpacity={0.65}
                >
                  <Text style={{ fontSize: key==='⌫'?20:22, fontWeight:'700', color: key==='⌫'?'#8a8070':'#0d0d0d' }}>
                    {key}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>

        {/* NOTE INPUT */}
        <View style={{ backgroundColor:'#fff', borderRadius:14, padding:14, flexDirection:'row', alignItems:'center', gap:12, marginBottom:10, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.05, shadowRadius:8, elevation:2 }}>
          <Text style={{ fontSize:18 }}>📝</Text>
          <TextInput
            style={{ flex:1, fontSize:14, color:'#0d0d0d' }}
            placeholder="Ghi chú (tuỳ chọn)..."
            placeholderTextColor="#ccc"
            value={note}
            onChangeText={setNote}
          />
        </View>

        {/* DATE ROW */}
        <View style={{ backgroundColor:'#fff', borderRadius:14, padding:14, flexDirection:'row', alignItems:'center', gap:12, marginBottom:10, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.05, shadowRadius:8, elevation:2 }}>
          <Text style={{ fontSize:18 }}>📅</Text>
          <View style={{ flex:1 }}>
            <Text style={{ color:'#8a8070', fontSize:10, fontWeight:'600', letterSpacing:1 }}>NGÀY</Text>
            <Text style={{ color:'#0d0d0d', fontSize:14, fontWeight:'500', marginTop:2 }}>
              {new Date().toLocaleDateString('vi-VN')} – Hôm nay
            </Text>
          </View>
        </View>

        {/* WALLET PICKER — mới thêm, cùng style với các row khác */}
        {wallets.length > 0 && (
          <View style={{ backgroundColor:'#fff', borderRadius:14, padding:14, marginBottom:10, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.05, shadowRadius:8, elevation:2 }}>
            <View style={{ flexDirection:'row', alignItems:'center', gap:8, marginBottom:10 }}>
              <Text style={{ fontSize:18 }}>💳</Text>
              <Text style={{ color:'#8a8070', fontSize:10, fontWeight:'600', letterSpacing:1 }}>CHỌN VÍ</Text>
            </View>
            <View style={{ flexDirection:'row', flexWrap:'wrap', gap:8 }}>
              {wallets.map(w => (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => setWalletId(w.id)}
                  style={{ paddingHorizontal:14, paddingVertical:8, borderRadius:99,
                    backgroundColor: walletId === w.id ? '#ff5c35' : '#f0ede8' }}
                  activeOpacity={0.75}
                >
                  <Text style={{ fontSize:12, fontWeight:'600',
                    color: walletId === w.id ? '#fff' : '#8a8070' }}>
                    {w.walletName}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        {/* CATEGORY CHIPS */}
        <Text style={{ color:'#8a8070', fontSize:10, fontWeight:'700', letterSpacing:1.5, marginBottom:10, marginTop:6 }}>DANH MỤC</Text>
        <View style={{ flexDirection:'row', flexWrap:'wrap', gap:8, marginBottom:22 }}>
          {CATS.map(c => (
            <TouchableOpacity
              key={c.cat}
              style={{ paddingHorizontal:14, paddingVertical:7, borderRadius:99, backgroundColor: catObj.cat===c.cat?'#ff5c35':'#e8e0d0' }}
              onPress={() => setCatObj(c)}
              activeOpacity={0.7}
            >
              <Text style={{ fontSize:12, fontWeight:'500', color: catObj.cat===c.cat?'#fff':'#8a8070' }}>{c.label}</Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* SAVE BUTTON */}
        <TouchableOpacity
          style={{ backgroundColor: saving ? '#888' : '#0d0d0d', borderRadius:16, paddingVertical:17, alignItems:'center' }}
          onPress={save}
          activeOpacity={0.85}
          disabled={saving}
        >
          <Text style={{ color:'#f5f0e8', fontSize:15, fontWeight:'700', letterSpacing:0.5 }}>
            {saving ? 'Đang lưu...' : 'Lưu giao dịch →'}
          </Text>
        </TouchableOpacity>

      </ScrollView>
    </View>
  );
}
