import React, { useState, useRef } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  StyleSheet,
  Platform,
  StatusBar,
  KeyboardAvoidingView,
  Keyboard,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { useApp } from "../context/AppContext";

const TOP = Platform.OS === "ios" ? 54 : (StatusBar.currentHeight || 24) + 10;

export default function LoginScreen({ nav }) {
  const { login, register } = useApp();

  const [tab, setTab] = useState("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [name, setName] = useState("");
  const [regEmail, setRegEmail] = useState("");
  const [regPass, setRegPass] = useState("");
  const [showReg, setShowReg] = useState(false);
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState(null);
  const emailRef = useRef(null);
  const passwordRef = useRef(null);
  const nameRef = useRef(null);
  const regEmailRef = useRef(null);
  const regPassRef = useRef(null);

  const handleLogin = async () => {
    Keyboard.dismiss();
    if (!email.trim() || !password) {
      Alert.alert("Thông báo", "Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    setLoading(true);
    const result = await login(email.trim(), password);
    setLoading(false);
    if (result.ok) {
      nav("dashboard");
    } else {
      Alert.alert("Đăng nhập thất bại", result.msg);
    }
  };

  const handleRegister = async () => {
    Keyboard.dismiss();
    if (!name.trim() || !regEmail.trim() || !regPass) {
      Alert.alert("Thông báo", "Vui lòng nhập đầy đủ thông tin!");
      return;
    }
    if (regPass.length < 6) {
      Alert.alert("Thông báo", "Mật khẩu tối thiểu 6 ký tự!");
      return;
    }
    setLoading(true);
    const result = await register(name.trim(), regEmail.trim(), regPass);
    setLoading(false);
    if (result.ok) {
      Alert.alert("✅ Đăng ký thành công!", "Vui lòng đăng nhập.", [
        {
          text: "OK",
          onPress: () => {
            setTab("login");
            setEmail(regEmail.trim());
            setPassword("");
          },
        },
      ]);
      setName("");
      setRegEmail("");
      setRegPass("");
    } else {
      Alert.alert("Đăng ký thất bại", result.msg);
    }
  };

  return (
    <KeyboardAvoidingView
      style={s.root}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
      enabled={Platform.OS === "ios"}
    >
      <ExpoStatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={s.scroll}
        keyboardShouldPersistTaps="handled"
      >
        
        <View style={s.header}>
          <View style={s.logoIcon}>
            <MaterialCommunityIcons
              name="plus-circle"
              size={32}
              color="#ff6a00"
            />
          </View>
          <Text style={s.logoText}>TLMoney</Text>
          <Text style={s.logoSub}>Quản lý tài chính thông minh</Text>
        </View>

        
        <View style={s.tabContainer}>
          <TouchableOpacity
            style={[s.tabBtn, tab === "login" && s.tabBtnActive]}
            onPress={() => setTab("login")}
            activeOpacity={0.7}
          >
            <Text style={[s.tabBtnText, tab === "login" && s.tabBtnTextActive]}>
              Đăng nhập
            </Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[s.tabBtn, tab === "register" && s.tabBtnActive]}
            onPress={() => setTab("register")}
            activeOpacity={0.7}
          >
            <Text
              style={[s.tabBtnText, tab === "register" && s.tabBtnTextActive]}
            >
              Đăng ký
            </Text>
          </TouchableOpacity>
        </View>

        
        <View style={s.formBox}>
          
          {tab === "login" && (
            <>
              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Email hoặc Username</Text>
                <View
                  style={[
                    s.inputField,
                    focusedField === "email" && s.inputFieldFocused,
                  ]}
                  pointerEvents="box-none"
                >
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={18}
                    color={focusedField === "email" ? "#ff6a00" : "#888"}
                  />
                  <TextInput
                    ref={emailRef}
                    style={s.textInput}
                    value={email}
                    onChangeText={setEmail}
                    onFocus={() => setFocusedField("email")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Nhập email hoặc username"
                    placeholderTextColor="#666"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    returnKeyType="next"
                    onSubmitEditing={() => passwordRef.current?.focus()}
                  />
                </View>
              </View>

              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Mật khẩu</Text>
                <View
                  style={[
                    s.inputField,
                    focusedField === "password" && s.inputFieldFocused,
                  ]}
                  pointerEvents="box-none"
                >
                  <MaterialCommunityIcons
                    name="lock-outline"
                    size={18}
                    color={focusedField === "password" ? "#ff6a00" : "#888"}
                  />
                  <TextInput
                    ref={passwordRef}
                    style={s.textInput}
                    value={password}
                    onChangeText={setPassword}
                    onFocus={() => setFocusedField("password")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Nhập mật khẩu"
                    placeholderTextColor="#666"
                    secureTextEntry={!showPass}
                    returnKeyType="send"
                    onSubmitEditing={handleLogin}
                  />
                  <TouchableOpacity
                    onPress={() => setShowPass(!showPass)}
                    hitSlop={8}
                  >
                    <MaterialCommunityIcons
                      name={showPass ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color="#888"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                onPress={() =>
                  Alert.alert("Quên mật khẩu", "Vui lòng liên hệ support.")
                }
                activeOpacity={0.6}
              >
                <Text style={s.forgotLink}>Quên mật khẩu?</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[s.submitBtn, loading && { opacity: 0.6 }]}
                onPress={handleLogin}
                activeOpacity={0.85}
                disabled={loading}
              >
                <Text style={s.submitBtnText}>
                  {loading ? "Đang đăng nhập..." : "Đăng nhập"}
                </Text>
              </TouchableOpacity>

              <View style={s.switchContainer}>
                <Text style={s.switchText}>Chưa có tài khoản? </Text>
                <TouchableOpacity
                  onPress={() => setTab("register")}
                  activeOpacity={0.6}
                >
                  <Text style={s.switchLink}>Tạo tài khoản</Text>
                </TouchableOpacity>
              </View>
            </>
          )}

          
          {tab === "register" && (
            <>
              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Họ và tên</Text>
                <View
                  style={[
                    s.inputField,
                    focusedField === "name" && s.inputFieldFocused,
                  ]}
                  pointerEvents="box-none"
                >
                  <MaterialCommunityIcons
                    name="account-outline"
                    size={18}
                    color={focusedField === "name" ? "#ff6a00" : "#888"}
                  />
                  <TextInput
                    ref={nameRef}
                    style={s.textInput}
                    value={name}
                    onChangeText={setName}
                    onFocus={() => setFocusedField("name")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Ví dụ: Nguyễn Văn A"
                    placeholderTextColor="#666"
                    returnKeyType="next"
                    onSubmitEditing={() => regEmailRef.current?.focus()}
                  />
                </View>
              </View>

              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Email</Text>
                <View
                  style={[
                    s.inputField,
                    focusedField === "regEmail" && s.inputFieldFocused,
                  ]}
                  pointerEvents="box-none"
                >
                  <MaterialCommunityIcons
                    name="email-outline"
                    size={18}
                    color={focusedField === "regEmail" ? "#ff6a00" : "#888"}
                  />
                  <TextInput
                    ref={regEmailRef}
                    style={s.textInput}
                    value={regEmail}
                    onChangeText={setRegEmail}
                    onFocus={() => setFocusedField("regEmail")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Nhập email"
                    placeholderTextColor="#666"
                    keyboardType="email-address"
                    autoCapitalize="none"
                    returnKeyType="next"
                    onSubmitEditing={() => regPassRef.current?.focus()}
                  />
                </View>
              </View>

              <View style={s.fieldGroup}>
                <Text style={s.fieldLabel}>Mật khẩu</Text>
                <View
                  style={[
                    s.inputField,
                    focusedField === "regPass" && s.inputFieldFocused,
                  ]}
                  pointerEvents="box-none"
                >
                  <MaterialCommunityIcons
                    name="lock-outline"
                    size={18}
                    color={focusedField === "regPass" ? "#ff6a00" : "#888"}
                  />
                  <TextInput
                    ref={regPassRef}
                    style={s.textInput}
                    value={regPass}
                    onChangeText={setRegPass}
                    onFocus={() => setFocusedField("regPass")}
                    onBlur={() => setFocusedField(null)}
                    placeholder="Tối thiểu 6 ký tự"
                    placeholderTextColor="#666"
                    secureTextEntry={!showReg}
                    returnKeyType="send"
                    onSubmitEditing={handleRegister}
                  />
                  <TouchableOpacity
                    onPress={() => setShowReg(!showReg)}
                    hitSlop={8}
                  >
                    <MaterialCommunityIcons
                      name={showReg ? "eye-off-outline" : "eye-outline"}
                      size={18}
                      color="#888"
                    />
                  </TouchableOpacity>
                </View>
              </View>

              <TouchableOpacity
                style={[s.submitBtn, loading && { opacity: 0.6 }]}
                onPress={handleRegister}
                activeOpacity={0.85}
                disabled={loading}
              >
                <Text style={s.submitBtnText}>
                  {loading ? "Đang tạo tài khoản..." : "Đăng ký"}
                </Text>
              </TouchableOpacity>

              <View style={s.switchContainer}>
                <Text style={s.switchText}>Đã có tài khoản? </Text>
                <TouchableOpacity
                  onPress={() => setTab("login")}
                  activeOpacity={0.6}
                >
                  <Text style={s.switchLink}>Đăng nhập</Text>
                </TouchableOpacity>
              </View>
            </>
          )}
        </View>

        <View style={{ height: 20 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const s = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: "#0d0d0d",
  },
  scroll: {
    paddingHorizontal: 20,
    paddingTop: TOP,
    paddingBottom: 40,
  },
  header: {
    alignItems: "center",
    marginBottom: 40,
  },
  logoIcon: {
    marginBottom: 12,
  },
  logoText: {
    fontSize: 28,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
    marginBottom: 4,
  },
  logoSub: {
    fontSize: 13,
    color: "#888",
    fontWeight: "400",
  },
  tabContainer: {
    flexDirection: "row",
    gap: 12,
    marginBottom: 32,
    backgroundColor: "#1a1a1a",
    padding: 4,
    borderRadius: 10,
  },
  tabBtn: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    alignItems: "center",
  },
  tabBtnActive: {
    backgroundColor: "#ff6a00",
  },
  tabBtnText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#666",
  },
  tabBtnTextActive: {
    color: "#fff",
  },
  formBox: {
    backgroundColor: "#1a1a1a",
    borderRadius: 14,
    padding: 24,
    borderWidth: 1,
    borderColor: "#2a2a2a",
  },
  fieldGroup: {
    marginBottom: 20,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: "#ddd",
    marginBottom: 8,
    letterSpacing: 0.3,
  },
  inputField: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#0d0d0d",
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: "#333",
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    minHeight: 48,
  },
  inputFieldFocused: {
    borderColor: "#ff6a00",
    backgroundColor: "#151515",
  },
  textInput: {
    flex: 1,
    fontSize: 15,
    color: "#f5f0e8",
    fontWeight: "500",
    paddingVertical: 0,
  },
  forgotLink: {
    alignSelf: "flex-end",
    color: "#ff6a00",
    fontSize: 13,
    fontWeight: "500",
    marginBottom: 20,
    marginTop: -8,
  },
  submitBtn: {
    backgroundColor: "#ff6a00",
    borderRadius: 10,
    paddingVertical: 14,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 8,
    marginBottom: 24,
    shadowColor: "#ff6a00",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  submitBtnText: {
    color: "#fff",
    fontSize: 15,
    fontWeight: "700",
    letterSpacing: 0.3,
  },
  switchContainer: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 4,
  },
  switchText: {
    color: "#888",
    fontSize: 13,
    fontWeight: "400",
  },
  switchLink: {
    color: "#ff6a00",
    fontSize: 13,
    fontWeight: "600",
  },
});
