// src/screens/LoginScreen.js
// Giao diện GỐC giữ nguyên 100%
// Chỉ thay: label EMAIL → USERNAME / EMAIL, bỏ hardcode demo account
import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  ScrollView, Alert, StyleSheet, Platform, StatusBar,
} from 'react-native';
import { StatusBar as ExpoStatusBar } from 'expo-status-bar';
import { useApp } from '../context/AppContext';

const TOP = Platform.OS === 'ios' ? 54 : (StatusBar.currentHeight || 24) + 10;

export default function LoginScreen({ nav }) {
  const { login, register } = useApp();

  const [tab,      setTab]      = useState('login');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);

  // Register fields
  const [name,     setName]     = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPass,  setRegPass]  = useState('');
  const [showReg,  setShowReg]  = useState(false);
  const [loading,  setLoading]  = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.ok) {
      nav('dashboard');
    } else {
      Alert.alert('Đăng nhập thất bại', result.msg);
    }
  };

  const handleRegister = async () => {
    if (!name.trim() || !regEmail.trim() || !regPass) {
      Alert.alert('Thông báo', 'Vui lòng nhập đầy đủ thông tin!');
      return;
    }
    if (regPass.length < 6) {
      Alert.alert('Thông báo', 'Mật khẩu tối thiểu 6 ký tự!');
      return;
    }
    setLoading(true);
    const result = await register(name.trim(), regEmail.trim(), regPass);
    setLoading(false);
    if (result.ok) {
      Alert.alert('✅ Đăng ký thành công!', 'Vui lòng đăng nhập.', [
        { text: 'OK', onPress: () => { setTab('login'); setEmail(regEmail.trim()); setPassword(''); } }
      ]);
      setName(''); setRegEmail(''); setRegPass('');
    } else {
      Alert.alert('Đăng ký thất bại', result.msg);
    }
  };

  return (
    <View style={s.root}>
      <ExpoStatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
      >

        {/* LOGO ROW */}
        <View style={s.logoRow}>
          <View style={s.logoIcon}>
            <Text style={s.logoPlus}>+</Text>
          </View>
          <Text style={s.logoText}>
            TL<Text style={{ color: '#ff6a00' }}>Money</Text>
          </Text>
        </View>

        {/* HEADLINE */}
        <Text style={s.headline}>
          Quản lý{'\n'}chi tiêu{' '}
          <Text style={{ color: '#ff6a00' }}>thông minh</Text>
        </Text>
        <Text style={s.subline}>Kiểm soát tài chính — mọi lúc, mọi nơi</Text>

        {/* STATS CARDS */}
        <View style={s.statsRow}>
          <View style={s.statCard}>
            <Text style={s.statLbl}>THU THÁNG</Text>
            <Text style={[s.statVal, { color: '#10b981' }]}>+12.4M</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statLbl}>CHI THÁNG</Text>
            <Text style={[s.statVal, { color: '#ff6a00' }]}>-8.1M</Text>
          </View>
          <View style={s.statCard}>
            <Text style={s.statLbl}>TIẾT KIỆM</Text>
            <Text style={[s.statVal, { color: '#f5f0e8' }]}>4.3M</Text>
          </View>
        </View>

        <View style={s.divider} />

        {/* HINT */}
        <View style={{ backgroundColor:'#1a1a1a', borderRadius:10, padding:10, marginBottom:16, borderWidth:1, borderColor:'#2a2a2a' }}>
          <Text style={{ color:'#666', fontSize:11 }}>
            💡 <Text style={{ color:'#ff6a00' }}>Demo:</Text> luannv / luannv
          </Text>
        </View>

        {/* TAB SWITCHER */}
        <View style={s.tabs}>
          <TouchableOpacity
            style={[s.tabBtn, tab === 'login' && s.tabActive]}
            onPress={() => setTab('login')}
            activeOpacity={0.85}
          >
            <Text style={[s.tabTxt, tab === 'login' && s.tabTxtActive]}>Đăng nhập</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.tabBtn, tab === 'register' && s.tabActive]}
            onPress={() => setTab('register')}
            activeOpacity={0.85}
          >
            <Text style={[s.tabTxt, tab === 'register' && s.tabTxtActive]}>Đăng ký</Text>
          </TouchableOpacity>
        </View>

        {/* ── LOGIN FORM ── */}
        {tab === 'login' && (
          <>
            <Text style={s.fieldLbl}>USERNAME / EMAIL</Text>
            <View style={[s.inputWrap, s.inputActive]}>
              <Text style={s.inputIcon}>✉</Text>
              <TextInput
                style={s.input}
                value={email}
                onChangeText={setEmail}
                placeholder="username hoặc email"
                placeholderTextColor="#555"
                autoCapitalize="none"
              />
            </View>

            <Text style={s.fieldLbl}>MẬT KHẨU</Text>
            <View style={s.inputWrap}>
              <Text style={s.inputIcon}>🔒</Text>
              <TextInput
                style={s.input}
                value={password}
                onChangeText={setPassword}
                placeholder="••••••••"
                placeholderTextColor="#555"
                secureTextEntry={!showPass}
              />
              <TouchableOpacity onPress={() => setShowPass(!showPass)} activeOpacity={0.7}>
                <Text style={s.eyeIcon}>{showPass ? '🙈' : '👁'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity style={{ alignSelf:'flex-end', marginBottom:22 }} activeOpacity={0.7}
              onPress={() => Alert.alert('Quên mật khẩu', 'Vui lòng liên hệ hỗ trợ.')}>
              <Text style={s.forgotTxt}>Quên mật khẩu?</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[s.mainBtn, loading && { opacity: 0.7 }]}
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={loading}
            >
              <Text style={s.mainBtnTxt}>{loading ? 'Đang đăng nhập...' : 'Đăng nhập →'}</Text>
            </TouchableOpacity>

            <View style={s.orRow}>
              <View style={s.orLine} />
              <Text style={s.orTxt}>HOẶC</Text>
              <View style={s.orLine} />
            </View>

            <View style={s.socialRow}>
              <TouchableOpacity style={s.socialBtn} activeOpacity={0.8}
                onPress={() => Alert.alert('Facebook', 'Chưa hỗ trợ')}>
                <Text style={s.socialIcon}>f</Text>
                <Text style={s.socialTxt}>Facebook</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.socialBtn} activeOpacity={0.8}
                onPress={() => Alert.alert('Google', 'Chưa hỗ trợ')}>
                <Text style={[s.socialIcon, { color:'#ea4335' }]}>G</Text>
                <Text style={s.socialTxt}>Google</Text>
              </TouchableOpacity>
            </View>

            <View style={s.bottomRow}>
              <Text style={s.bottomTxt}>Chưa có tài khoản? </Text>
              <TouchableOpacity onPress={() => setTab('register')} activeOpacity={0.7}>
                <Text style={s.bottomLink}>Đăng ký ngay</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

        {/* ── REGISTER FORM ── */}
        {tab === 'register' && (
          <>
            <Text style={s.fieldLbl}>HỌ TÊN</Text>
            <View style={s.inputWrap}>
              <Text style={s.inputIcon}>👤</Text>
              <TextInput
                style={s.input}
                value={name}
                onChangeText={setName}
                placeholder="Nguyễn Văn A"
                placeholderTextColor="#555"
              />
            </View>

            <Text style={s.fieldLbl}>EMAIL</Text>
            <View style={s.inputWrap}>
              <Text style={s.inputIcon}>✉</Text>
              <TextInput
                style={s.input}
                value={regEmail}
                onChangeText={setRegEmail}
                placeholder="email@example.com"
                placeholderTextColor="#555"
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <Text style={s.fieldLbl}>MẬT KHẨU</Text>
            <View style={[s.inputWrap, { marginBottom:28 }]}>
              <Text style={s.inputIcon}>🔒</Text>
              <TextInput
                style={s.input}
                value={regPass}
                onChangeText={setRegPass}
                placeholder="Tối thiểu 6 ký tự"
                placeholderTextColor="#555"
                secureTextEntry={!showReg}
              />
              <TouchableOpacity onPress={() => setShowReg(!showReg)} activeOpacity={0.7}>
                <Text style={s.eyeIcon}>{showReg ? '🙈' : '👁'}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={[s.mainBtn, loading && { opacity: 0.7 }]}
              onPress={handleRegister}
              activeOpacity={0.85}
              disabled={loading}
            >
              <Text style={s.mainBtnTxt}>{loading ? 'Đang xử lý...' : 'Đăng ký →'}</Text>
            </TouchableOpacity>

            <View style={s.orRow}>
              <View style={s.orLine} />
              <Text style={s.orTxt}>HOẶC</Text>
              <View style={s.orLine} />
            </View>

            <View style={s.socialRow}>
              <TouchableOpacity style={s.socialBtn} activeOpacity={0.8}
                onPress={() => Alert.alert('Facebook')}>
                <Text style={s.socialIcon}>f</Text>
                <Text style={s.socialTxt}>Facebook</Text>
              </TouchableOpacity>
              <TouchableOpacity style={s.socialBtn} activeOpacity={0.8}
                onPress={() => Alert.alert('Google')}>
                <Text style={[s.socialIcon, { color:'#ea4335' }]}>G</Text>
                <Text style={s.socialTxt}>Google</Text>
              </TouchableOpacity>
            </View>

            <View style={s.bottomRow}>
              <Text style={s.bottomTxt}>Đã có tài khoản? </Text>
              <TouchableOpacity onPress={() => setTab('login')} activeOpacity={0.7}>
                <Text style={s.bottomLink}>Đăng nhập ngay</Text>
              </TouchableOpacity>
            </View>
          </>
        )}

      </ScrollView>
    </View>
  );
}

const s = StyleSheet.create({
  root:   { flex:1, backgroundColor:'#0d0d0d' },
  scroll: { paddingHorizontal:24, paddingTop:TOP, paddingBottom:40 },

  logoRow:   { flexDirection:'row', alignItems:'center', gap:10, marginBottom:32 },
  logoIcon:  { width:44, height:44, borderRadius:13, backgroundColor:'#ff6a00', justifyContent:'center', alignItems:'center' },
  logoPlus:  { color:'#fff', fontSize:24, fontWeight:'800', lineHeight:28 },
  logoText:  { fontSize:22, fontWeight:'800', color:'#fff', letterSpacing:-0.5 },

  headline:  { fontSize:36, fontWeight:'800', color:'#fff', lineHeight:44, marginBottom:8 },
  subline:   { fontSize:14, color:'#666', marginBottom:24, fontWeight:'400' },

  statsRow:  { flexDirection:'row', gap:8, marginBottom:24 },
  statCard:  { flex:1, backgroundColor:'#1a1a1a', borderRadius:12, padding:12, borderWidth:1, borderColor:'#2a2a2a' },
  statLbl:   { color:'#555', fontSize:9, fontWeight:'700', letterSpacing:1, marginBottom:4 },
  statVal:   { fontSize:16, fontWeight:'800' },

  divider:   { height:1, backgroundColor:'#222', marginBottom:24 },

  tabs:         { flexDirection:'row', backgroundColor:'#1a1a1a', borderRadius:12, padding:4, marginBottom:24, gap:4 },
  tabBtn:       { flex:1, paddingVertical:11, borderRadius:9, alignItems:'center' },
  tabActive:    { backgroundColor:'#ff6a00' },
  tabTxt:       { fontSize:14, fontWeight:'600', color:'#555' },
  tabTxtActive: { color:'#fff' },

  fieldLbl:   { color:'#666', fontSize:11, fontWeight:'700', letterSpacing:1.5, marginBottom:8, marginTop:4 },
  inputWrap:  { flexDirection:'row', alignItems:'center', backgroundColor:'#1a1a1a', borderRadius:12, borderWidth:1, borderColor:'#2a2a2a', paddingHorizontal:14, paddingVertical:14, marginBottom:16, gap:10 },
  inputActive:{ borderColor:'#ff6a00' },
  inputIcon:  { fontSize:16, color:'#555' },
  input:      { flex:1, fontSize:15, color:'#f5f0e8' },
  eyeIcon:    { fontSize:16, color:'#555' },

  forgotTxt:  { color:'#ff6a00', fontSize:13, fontWeight:'500' },

  mainBtn:    { backgroundColor:'#ff6a00', borderRadius:14, paddingVertical:18, alignItems:'center', marginBottom:24, shadowColor:'#ff6a00', shadowOffset:{width:0,height:6}, shadowOpacity:0.35, shadowRadius:14, elevation:8 },
  mainBtnTxt: { color:'#fff', fontSize:16, fontWeight:'800', letterSpacing:0.3 },

  orRow:      { flexDirection:'row', alignItems:'center', gap:12, marginBottom:20 },
  orLine:     { flex:1, height:1, backgroundColor:'#2a2a2a' },
  orTxt:      { color:'#444', fontSize:11, fontWeight:'600', letterSpacing:1.5 },

  socialRow:  { flexDirection:'row', gap:12, marginBottom:28 },
  socialBtn:  { flex:1, flexDirection:'row', alignItems:'center', justifyContent:'center', gap:8, backgroundColor:'#1a1a1a', borderRadius:12, paddingVertical:14, borderWidth:1, borderColor:'#2a2a2a' },
  socialIcon: { fontSize:16, fontWeight:'800', color:'#4267B2' },
  socialTxt:  { color:'#f5f0e8', fontSize:14, fontWeight:'500' },

  bottomRow:  { flexDirection:'row', justifyContent:'center', alignItems:'center' },
  bottomTxt:  { color:'#666', fontSize:13 },
  bottomLink: { color:'#ff6a00', fontSize:13, fontWeight:'600' },
});
