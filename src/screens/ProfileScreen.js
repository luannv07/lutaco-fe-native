// src/screens/ProfileScreen.js
// Thêm: Cập nhật thông tin cá nhân + Xuất Excel — giữ nguyên 100% giao diện gốc
import React, { useState } from 'react';
import { View, Text, ScrollView, TouchableOpacity, Alert, Modal, TextInput, Platform } from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { C, TOP } from '../theme';
import { useApp } from '../context/AppContext';
import { BottomNav } from '../components';
import { api } from '../services/api';

function MenuItem({ icon, ibg, title, right, onPress }) {
  return (
    <TouchableOpacity
      style={{ backgroundColor:'#fff', borderRadius:15, padding:14, flexDirection:'row', alignItems:'center', gap:12, marginBottom:8, shadowColor:'#000', shadowOffset:{width:0,height:1}, shadowOpacity:0.04, shadowRadius:5, elevation:1 }}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={{ width:38, height:38, borderRadius:12, backgroundColor:ibg, justifyContent:'center', alignItems:'center' }}>
        <Text style={{ fontSize:18 }}>{icon}</Text>
      </View>
      <Text style={{ flex:1, fontSize:14, fontWeight:'500', color:'#0d0d0d' }}>{title}</Text>
      {right}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ nav }) {
  const { user, logout, transactions, stats, fetchCategories } = useApp();

  const [showEdit,  setShowEdit]  = useState(false);
  const [fullName,  setFullName]  = useState(user?.name  || '');
  const [address,   setAddress]   = useState('');
  const [gender,    setGender]    = useState('OTHER');
  const [saving,    setSaving]    = useState(false);
  const [exporting, setExporting] = useState(false);

  const txCount   = transactions.length;
  const savingPct = stats.thu > 0 ? Math.round((stats.balance / stats.thu) * 100) : 0;
  const catCount  = [...new Set(transactions.map(t => t.cat))].length;

  const handleLogout = () => {
    Alert.alert('Đăng xuất', 'Bạn có chắc muốn đăng xuất?', [
      { text: 'Huỷ', style: 'cancel' },
      { text: 'Đăng xuất', style: 'destructive', onPress: async () => { await logout(); nav('login'); } },
    ]);
  };

  // Cập nhật thông tin cá nhân — PUT /api/v1/users/{id}
  const handleUpdateProfile = async () => {
    if (!fullName.trim()) { Alert.alert('Thông báo', 'Vui lòng nhập họ tên!'); return; }
    if (!user?.id) { Alert.alert('Lỗi', 'Không tìm thấy ID người dùng'); return; }
    setSaving(true);
    try {
      await api.put(`/api/v1/users/${user.id}`, {
        fullName: fullName.trim(),
        address:  address.trim() || undefined,
        gender,
      });
      setShowEdit(false);
      Alert.alert('✅ Thành công', 'Đã cập nhật thông tin cá nhân!');
    } catch (e) {
      Alert.alert('Lỗi', e.message || 'Không thể cập nhật');
    }
    setSaving(false);
  };

  // Xuất Excel — GET /api/v1/dashboard/export/basic
  const handleExport = async () => {
    setExporting(true);
    try {
      const res = await api.get('/api/v1/dashboard/export/basic');
      Alert.alert('✅ Xuất thành công', 'File báo cáo đã được tạo trên server. Vui lòng kiểm tra email hoặc tải về từ hệ thống.');
    } catch (e) {
      Alert.alert('Lỗi', e.message || 'Không thể xuất báo cáo');
    }
    setExporting(false);
  };

  return (
    <View style={{ flex:1, backgroundColor:'#f5f0e8' }}>
      <ExpoStatusBar style="dark" />

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom:40 }}>

        {/* AVATAR HEADER */}
        <View style={{ alignItems:'center', paddingTop:TOP, paddingBottom:22 }}>
          <View style={{ position:'relative', marginBottom:12 }}>
            <View style={{ width:80, height:80, borderRadius:22, backgroundColor:'#ff5c35', justifyContent:'center', alignItems:'center', shadowColor:'#ff5c35', shadowOffset:{width:0,height:10}, shadowOpacity:0.32, shadowRadius:20, elevation:12 }}>
              <Text style={{ fontSize:32 }}>👤</Text>
            </View>
            <TouchableOpacity
              style={{ position:'absolute', bottom:-4, right:-4, width:24, height:24, borderRadius:8, backgroundColor:'#0d0d0d', justifyContent:'center', alignItems:'center', borderWidth:2, borderColor:'#f5f0e8' }}
              onPress={() => setShowEdit(true)}
            >
              <Text style={{ color:'#fff', fontSize:10 }}>✏</Text>
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize:22, fontWeight:'800', color:'#0d0d0d' }}>
            {user?.name || 'Người dùng'}
          </Text>
          <Text style={{ color:'#8a8070', fontSize:13, marginTop:2 }}>
            {user?.email || ''}
          </Text>
          {user?.plan === 'PREMIUM' && (
            <View style={{ backgroundColor:'#f59e0b', borderRadius:99, paddingHorizontal:10, paddingVertical:3, marginTop:6 }}>
              <Text style={{ color:'#fff', fontSize:10, fontWeight:'700' }}>⭐ PREMIUM</Text>
            </View>
          )}
        </View>

        {/* STATS */}
        <View style={{ flexDirection:'row', gap:10, paddingHorizontal:20, marginBottom:24 }}>
          {[
            { v: String(txCount),            l:'Giao dịch', c:'#ff5c35' },
            { v: Math.max(savingPct, 0)+'%', l:'Tiết kiệm', c:'#10b981' },
            { v: String(catCount),           l:'Danh mục',  c:'#3b82f6' },
          ].map(s => (
            <View key={s.l} style={{ flex:1, backgroundColor:'#fff', borderRadius:16, padding:14, alignItems:'center', shadowColor:'#000', shadowOffset:{width:0,height:2}, shadowOpacity:0.05, shadowRadius:8, elevation:2 }}>
              <Text style={{ fontSize:20, fontWeight:'800', color:s.c }}>{s.v}</Text>
              <Text style={{ color:'#8a8070', fontSize:10, marginTop:3 }}>{s.l}</Text>
            </View>
          ))}
        </View>

        {/* TÀI KHOẢN */}
        <Text style={{ color:'#8a8070', fontSize:10, fontWeight:'700', letterSpacing:1.5, paddingHorizontal:20, marginBottom:10 }}>TÀI KHOẢN</Text>
        <View style={{ paddingHorizontal:20, marginBottom:20 }}>
          <MenuItem
            icon="👤" ibg="#eef3ff"
            title="Thông tin cá nhân"
            right={<Text style={{ color:'#ccc', fontSize:16 }}>›</Text>}
            onPress={() => { setFullName(user?.name || ''); setShowEdit(true); }}
          />
          <MenuItem
            icon="🔔" ibg="#eefaf5"
            title="Thông báo"
            right={
              <View style={{ backgroundColor:'#ff5c35', borderRadius:99, paddingHorizontal:7, paddingVertical:2 }}>
                <Text style={{ color:'#fff', fontSize:9, fontWeight:'700' }}>3</Text>
              </View>
            }
            onPress={() => Alert.alert('Thông báo', 'Tính năng đang phát triển')}
          />
          <MenuItem
            icon="💰" ibg="#fef9ee"
            title="Đơn vị tiền tệ"
            right={<Text style={{ color:'#8a8070', fontSize:13 }}>VNĐ</Text>}
            onPress={() => Alert.alert('Đơn vị tiền tệ', 'Hiện tại: VNĐ (₫)')}
          />
        </View>

        {/* DỮ LIỆU */}
        <Text style={{ color:'#8a8070', fontSize:10, fontWeight:'700', letterSpacing:1.5, paddingHorizontal:20, marginBottom:10 }}>DỮ LIỆU</Text>
        <View style={{ paddingHorizontal:20, marginBottom:24 }}>
          <MenuItem
            icon="📤" ibg="#eef3ff"
            title={exporting ? 'Đang xuất...' : 'Xuất báo cáo Excel'}
            right={<Text style={{ color:'#ccc', fontSize:16 }}>›</Text>}
            onPress={handleExport}
          />
          <MenuItem
            icon="🔒" ibg="#f5eeff"
            title="Bảo mật & PIN"
            right={<Text style={{ color:'#ccc', fontSize:16 }}>›</Text>}
            onPress={() => Alert.alert('Bảo mật & PIN', 'Tính năng đang phát triển')}
          />
        </View>

        {/* LOGOUT */}
        <TouchableOpacity
          style={{ marginHorizontal:20, borderWidth:2, borderColor:'rgba(255,92,53,0.2)', borderRadius:15, paddingVertical:15, alignItems:'center', backgroundColor:'#fff' }}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={{ color:'#ff5c35', fontSize:14, fontWeight:'700' }}>Đăng xuất</Text>
        </TouchableOpacity>

      </ScrollView>

      <BottomNav active="profile" onPress={nav} />

      {/* ── MODAL CẬP NHẬT THÔNG TIN ── */}
      <Modal visible={showEdit} animationType="slide" transparent>
        <View style={{ flex:1, backgroundColor:'rgba(0,0,0,0.5)', justifyContent:'flex-end' }}>
          <View style={{ backgroundColor:'#fff', borderTopLeftRadius:24, borderTopRightRadius:24, padding:24, paddingBottom: Platform.OS==='ios'?40:24 }}>

            <View style={{ flexDirection:'row', justifyContent:'space-between', alignItems:'center', marginBottom:20 }}>
              <Text style={{ fontSize:18, fontWeight:'800', color:'#0d0d0d' }}>Thông tin cá nhân</Text>
              <TouchableOpacity onPress={() => setShowEdit(false)} activeOpacity={0.7}>
                <Text style={{ fontSize:22, color:'#8a8070' }}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={lbl}>HỌ TÊN</Text>
            <TextInput value={fullName} onChangeText={setFullName} placeholder="Nguyễn Văn A" placeholderTextColor="#ccc" style={inp} />

            <Text style={lbl}>ĐỊA CHỈ</Text>
            <TextInput value={address} onChangeText={setAddress} placeholder="Hà Nội" placeholderTextColor="#ccc" style={inp} />

            <Text style={lbl}>GIỚI TÍNH</Text>
            <View style={{ flexDirection:'row', gap:8, marginBottom:20 }}>
              {[['MALE','Nam'],['FEMALE','Nữ'],['OTHER','Khác']].map(([val, label]) => (
                <TouchableOpacity
                  key={val} onPress={() => setGender(val)}
                  style={{ flex:1, paddingVertical:9, borderRadius:10, alignItems:'center',
                    backgroundColor: gender===val ? '#ff5c35' : '#f0ede8' }}
                  activeOpacity={0.8}
                >
                  <Text style={{ fontSize:13, fontWeight:'600', color: gender===val?'#fff':'#8a8070' }}>{label}</Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleUpdateProfile}
              disabled={saving}
              activeOpacity={0.85}
              style={{ backgroundColor: saving?'#888':'#0d0d0d', borderRadius:14, paddingVertical:16, alignItems:'center' }}
            >
              <Text style={{ color:'#f5f0e8', fontSize:15, fontWeight:'700' }}>
                {saving ? 'Đang lưu...' : 'Lưu thay đổi →'}
              </Text>
            </TouchableOpacity>

          </View>
        </View>
      </Modal>

    </View>
  );
}

const lbl = { color:'#8a8070', fontSize:10, fontWeight:'700', letterSpacing:1.5, marginBottom:8 };
const inp = { backgroundColor:'#f5f0e8', borderRadius:12, paddingHorizontal:14, paddingVertical:13, fontSize:14, color:'#0d0d0d', marginBottom:16 };
