import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Platform,
  Linking,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { C, TOP } from "../theme";
import { useApp } from "../context/AppContext";
import { BottomNav } from "../components";

function MenuItem({ icon, ibg, title, right, onPress }) {
  return (
    <TouchableOpacity
      style={{
        backgroundColor: "#1a1a1a",
        borderWidth: 1,
        borderColor: "#2a2a2a",
        borderRadius: 15,
        padding: 14,
        flexDirection: "row",
        alignItems: "center",
        gap: 12,
        marginBottom: 8,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.04,
        shadowRadius: 5,
        elevation: 1,
      }}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View
        style={{
          width: 38,
          height: 38,
          borderRadius: 12,
          backgroundColor: ibg,
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <MaterialCommunityIcons name={icon} size={18} color="#f5f0e8" />
      </View>
      <Text
        style={{ flex: 1, fontSize: 14, fontWeight: "500", color: "#f5f0e8" }}
      >
        {title}
      </Text>
      {right}
    </TouchableOpacity>
  );
}

export default function ProfileScreen({ nav }) {
  const {
    user,
    logout,
    transactions,
    stats,
    updateProfile,
    activatePremiumTrial,
  } = useApp();

  const [showEdit, setShowEdit] = useState(false);
  const [fullName, setFullName] = useState(user?.fullName || user?.name || "");
  const [address, setAddress] = useState(user?.address || "");
  const [gender, setGender] = useState(user?.gender || "OTHER");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setFullName(user?.fullName || user?.name || "");
    setAddress(user?.address || "");
    setGender(user?.gender || "OTHER");
  }, [user]);

  const txCount = transactions.length;
  const savingPct =
    stats.thu > 0 ? Math.round((stats.balance / stats.thu) * 100) : 0;
  const catCount = [...new Set(transactions.map((t) => t.cat))].length;

  const handleLogout = () => {
    Alert.alert("Đăng xuất", "Bạn có chắc muốn đăng xuất?", [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Đăng xuất",
        style: "destructive",
        onPress: async () => {
          await logout();
          nav("login");
        },
      },
    ]);
  };
  const handleUpdateProfile = async () => {
    if (!fullName.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập họ tên!");
      return;
    }
    if (!user?.id) {
      Alert.alert("Lỗi", "Không tìm thấy ID người dùng");
      return;
    }
    setSaving(true);
    const res = await updateProfile({
      userId: user.id,
      fullName: fullName.trim(),
      address,
      gender,
    });
    if (res?.ok) {
      setShowEdit(false);
      Alert.alert("✅ Thành công", "Đã cập nhật thông tin cá nhân!");
    } else {
      Alert.alert("Lỗi", res?.msg || "Không thể cập nhật");
    }
    setSaving(false);
  };

  const handleActivatePremium = async () => {
    if (user?.plan === "PREMIUM") {
      Alert.alert("Premium", "Tài khoản của bạn đã là Premium");
      return;
    }
    Alert.alert("Nâng cấp Premium", "Tạo thanh toán để nâng cấp Premium?", [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Tiếp tục",
        onPress: async () => {
          const res = await activatePremiumTrial();
          if (res?.ok && res?.url) {
            const canOpen = await Linking.canOpenURL(res.url);
            if (canOpen) {
              await Linking.openURL(res.url);
              Alert.alert(
                "Thanh toán Premium",
                "Đã mở trang thanh toán Premium.",
              );
              return;
            }
          }
          if (res?.ok) {
            Alert.alert(
              "Thông báo",
              res?.msg || "Đã gửi yêu cầu nâng cấp Premium",
            );
          } else {
            Alert.alert("Lỗi", res?.msg || "Không thể kích hoạt Premium");
          }
        },
      },
    ]);
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0d0d0d" }}>
      <ExpoStatusBar style="light" />

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingBottom: 110 }}
      >
        
        <View
          style={{ alignItems: "center", paddingTop: TOP, paddingBottom: 22 }}
        >
          <View style={{ position: "relative", marginBottom: 12 }}>
            <View
              style={{
                width: 80,
                height: 80,
                borderRadius: 22,
                backgroundColor: "#ff5c35",
                justifyContent: "center",
                alignItems: "center",
                shadowColor: "#ff5c35",
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.32,
                shadowRadius: 20,
                elevation: 12,
              }}
            >
              <MaterialCommunityIcons name="account" size={32} color="#fff" />
            </View>
            <TouchableOpacity
              style={{
                position: "absolute",
                bottom: -4,
                right: -4,
                width: 24,
                height: 24,
                borderRadius: 8,
                backgroundColor: "#0d0d0d",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 2,
                borderColor: "#0d0d0d",
              }}
              onPress={() => setShowEdit(true)}
            >
              <MaterialCommunityIcons name="pencil" size={10} color="#fff" />
            </TouchableOpacity>
          </View>
          <Text style={{ fontSize: 22, fontWeight: "800", color: "#f5f0e8" }}>
            {user?.name || "Người dùng"}
          </Text>
          <Text style={{ color: "#888", fontSize: 13, marginTop: 2 }}>
            {user?.email || ""}
          </Text>
          {user?.plan === "PREMIUM" && (
            <View
              style={{
                backgroundColor: "#f59e0b",
                borderRadius: 99,
                paddingHorizontal: 10,
                paddingVertical: 3,
                marginTop: 6,
              }}
            >
              <Text style={{ color: "#fff", fontSize: 10, fontWeight: "700" }}>
                ⭐ PREMIUM
              </Text>
            </View>
          )}
        </View>

        
        <View
          style={{
            flexDirection: "row",
            gap: 10,
            paddingHorizontal: 20,
            marginBottom: 24,
          }}
        >
          {[
            { v: String(txCount), l: "Giao dịch", c: "#ff5c35" },
            { v: Math.max(savingPct, 0) + "%", l: "Tiết kiệm", c: "#10b981" },
            { v: String(catCount), l: "Danh mục", c: "#3b82f6" },
          ].map((s) => (
            <View
              key={s.l}
              style={{
                flex: 1,
                backgroundColor: "#1a1a1a",
                borderWidth: 1,
                borderColor: "#2a2a2a",
                borderRadius: 16,
                padding: 14,
                alignItems: "center",
                shadowColor: "#000",
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.05,
                shadowRadius: 8,
                elevation: 2,
              }}
            >
              <Text style={{ fontSize: 20, fontWeight: "800", color: s.c }}>
                {s.v}
              </Text>
              <Text style={{ color: "#888", fontSize: 10, marginTop: 3 }}>
                {s.l}
              </Text>
            </View>
          ))}
        </View>

        
        <Text
          style={{
            color: "#888",
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 1.5,
            paddingHorizontal: 20,
            marginBottom: 10,
          }}
        >
          TÀI KHOẢN
        </Text>
        <View style={{ paddingHorizontal: 20, marginBottom: 20 }}>
          <MenuItem
            icon="account-outline"
            ibg="#232323"
            title="Thông tin cá nhân"
            right={<Text style={{ color: "#ccc", fontSize: 16 }}>›</Text>}
            onPress={() => {
              setFullName(user?.fullName || user?.name || "");
              setAddress(user?.address || "");
              setGender(user?.gender || "OTHER");
              setShowEdit(true);
            }}
          />
          <MenuItem
            icon="bell-outline"
            ibg="#232323"
            title="Thông báo"
            right={
              <View
                style={{
                  backgroundColor: "#ff5c35",
                  borderRadius: 99,
                  paddingHorizontal: 7,
                  paddingVertical: 2,
                }}
              >
                <Text style={{ color: "#fff", fontSize: 9, fontWeight: "700" }}>
                  3
                </Text>
              </View>
            }
            onPress={() =>
              Alert.alert("Thông báo", "Tính năng đang phát triển")
            }
          />
          <MenuItem
            icon="cash-multiple"
            ibg="#232323"
            title="Đơn vị tiền tệ"
            right={<Text style={{ color: "#888", fontSize: 13 }}>VNĐ</Text>}
            onPress={() => Alert.alert("Đơn vị tiền tệ", "Hiện tại: VNĐ (₫)")}
          />
          <MenuItem
            icon="crown-outline"
            ibg={user?.plan === "PREMIUM" ? "#f59e0b" : "#232323"}
            title={
              user?.plan === "PREMIUM"
                ? "Gói Premium đang hoạt động"
                : "Nâng cấp Premium"
            }
            right={
              <Text
                style={{
                  color: user?.plan === "PREMIUM" ? "#f59e0b" : "#888",
                  fontSize: 12,
                  fontWeight: "700",
                }}
              >
                {user?.plan === "PREMIUM" ? "ACTIVE" : "FREEMIUM"}
              </Text>
            }
            onPress={handleActivatePremium}
          />
        </View>

        
        <Text
          style={{
            color: "#888",
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 1.5,
            paddingHorizontal: 20,
            marginBottom: 10,
          }}
        >
          DỮ LIỆU
        </Text>
        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
          <MenuItem
            icon="shield-lock-outline"
            ibg="#232323"
            title="Bảo mật & PIN"
            right={<Text style={{ color: "#ccc", fontSize: 16 }}>›</Text>}
            onPress={() =>
              Alert.alert("Bảo mật & PIN", "Tính năng đang phát triển")
            }
          />
        </View>

        
        <TouchableOpacity
          style={{
            marginHorizontal: 20,
            borderWidth: 2,
            borderColor: "rgba(255,92,53,0.2)",
            borderRadius: 15,
            paddingVertical: 15,
            alignItems: "center",
            backgroundColor: "#1a1a1a",
          }}
          onPress={handleLogout}
          activeOpacity={0.8}
        >
          <Text style={{ color: "#ff5c35", fontSize: 14, fontWeight: "700" }}>
            Đăng xuất
          </Text>
        </TouchableOpacity>
      </ScrollView>

      <BottomNav active="profile" onPress={nav} />

      
      <Modal visible={showEdit} animationType="slide" transparent>
        <View
          style={{
            flex: 1,
            backgroundColor: "rgba(0,0,0,0.5)",
            justifyContent: "flex-end",
          }}
        >
          <View
            style={{
              backgroundColor: "#1a1a1a",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              borderWidth: 1,
              borderColor: "#2a2a2a",
              padding: 24,
              paddingBottom: Platform.OS === "ios" ? 40 : 24,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                justifyContent: "space-between",
                alignItems: "center",
                marginBottom: 20,
              }}
            >
              <Text
                style={{ fontSize: 18, fontWeight: "800", color: "#f5f0e8" }}
              >
                Thông tin cá nhân
              </Text>
              <TouchableOpacity
                onPress={() => setShowEdit(false)}
                activeOpacity={0.7}
              >
                <Text style={{ fontSize: 22, color: "#888" }}>✕</Text>
              </TouchableOpacity>
            </View>

            <Text style={lbl}>HỌ TÊN</Text>
            <TextInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Nguyễn Văn A"
              placeholderTextColor="#666"
              style={inp}
            />

            <Text style={lbl}>ĐỊA CHỈ</Text>
            <TextInput
              value={address}
              onChangeText={setAddress}
              placeholder="Hà Nội"
              placeholderTextColor="#666"
              style={inp}
            />

            <Text style={lbl}>GIỚI TÍNH</Text>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 20 }}>
              {[
                ["MALE", "Nam"],
                ["FEMALE", "Nữ"],
                ["OTHER", "Khác"],
              ].map(([val, label]) => (
                <TouchableOpacity
                  key={val}
                  onPress={() => setGender(val)}
                  style={{
                    flex: 1,
                    paddingVertical: 9,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: gender === val ? "#ff5c35" : "#232323",
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      fontSize: 13,
                      fontWeight: "600",
                      color: gender === val ? "#fff" : "#888",
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TouchableOpacity
              onPress={handleUpdateProfile}
              disabled={saving}
              activeOpacity={0.85}
              style={{
                backgroundColor: saving ? "#888" : "#0d0d0d",
                borderRadius: 14,
                paddingVertical: 16,
                alignItems: "center",
              }}
            >
              <Text
                style={{ color: "#f5f0e8", fontSize: 15, fontWeight: "700" }}
              >
                {saving ? "Đang lưu..." : "Lưu thay đổi →"}
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const lbl = {
  color: "#888",
  fontSize: 10,
  fontWeight: "700",
  letterSpacing: 1.5,
  marginBottom: 8,
};
const inp = {
  backgroundColor: "#232323",
  borderWidth: 1,
  borderColor: "#2a2a2a",
  borderRadius: 12,
  paddingHorizontal: 14,
  paddingVertical: 13,
  fontSize: 14,
  color: "#f5f0e8",
  marginBottom: 16,
};
