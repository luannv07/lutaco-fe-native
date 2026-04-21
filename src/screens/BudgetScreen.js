import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Modal,
  TextInput,
  Platform,
  StatusBar,
  ActivityIndicator,
  AppState,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { C, TOP, fmt } from "../theme";
import { useApp } from "../context/AppContext";
import { BottomNav, ProgressBar } from "../components";

const PERIODS = [
  { key: "DAY", label: "Ngày" },
  { key: "WEEK", label: "Tuần" },
  { key: "MONTH", label: "Tháng" },
  { key: "YEAR", label: "Năm" },
];

export default function BudgetScreen({ nav }) {
  const { budgets, categories, createBudget, fetchBudgets } = useApp();

  const [showModal, setShowModal] = useState(false);
  const [budgetName, setBudgetName] = useState("");
  const [targetAmt, setTargetAmt] = useState("");
  const [period, setPeriod] = useState("MONTH");
  const [catId, setCatId] = useState(null);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState(null);

  const syncBudgets = useCallback(
    async (showLoading = true) => {
      if (showLoading) setSyncing(true);
      try {
        await fetchBudgets({ page: 1, size: 20 });
        setLastSyncedAt(new Date());
      } finally {
        if (showLoading) setSyncing(false);
      }
    },
    [fetchBudgets],
  );

  useEffect(() => {
    syncBudgets(true);

    const interval = setInterval(() => {
      syncBudgets(false);
    }, 30000);

    const sub = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        syncBudgets(false);
      }
    });

    return () => {
      clearInterval(interval);
      sub.remove();
    };
  }, [syncBudgets]);

  const overview = useMemo(() => {
    const total = budgets.reduce((s, b) => s + b.total, 0);
    const spent = budgets.reduce((s, b) => s + b.spent, 0);
    const pct = total > 0 ? Math.round((spent / total) * 100) : 0;
    return { total, spent, pct, remain: total - spent };
  }, [budgets]);

  const expenseCats = categories.filter(
    (c) => !c.categoryType || c.categoryType?.value === "EXPENSE",
  );

  const handleCreate = async () => {
    if (!budgetName.trim()) {
      Alert.alert("Thông báo", "Vui lòng nhập tên ngân sách!");
      return;
    }
    if (!targetAmt || isNaN(Number(targetAmt))) {
      Alert.alert("Thông báo", "Vui lòng nhập số tiền hợp lệ!");
      return;
    }
    if (!catId) {
      Alert.alert("Thông báo", "Vui lòng chọn danh mục!");
      return;
    }

    setSaving(true);
    const startDate = new Date().toISOString().split("T")[0];
    const res = await createBudget({
      categoryId: catId,
      name: budgetName.trim(),
      targetAmount: Number(targetAmt),
      period,
      startDate,
    });
    setSaving(false);

    if (res?.ok) {
      setShowModal(false);
      setBudgetName("");
      setTargetAmt("");
      setCatId(null);
      setPeriod("MONTH");
      Alert.alert("✅ Thành công", "Đã tạo ngân sách mới!");
    } else {
      Alert.alert("Lỗi", res?.msg || "Không thể tạo ngân sách");
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#0d0d0d" }}>
      <ExpoStatusBar style="light" />

      
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingTop: TOP,
          paddingBottom: 8,
        }}
      >
        <View>
          <Text style={{ fontSize: 22, fontWeight: "800", color: "#f5f0e8" }}>
            Ngân sách
          </Text>
          <Text style={{ color: "#666", fontSize: 10, marginTop: 2 }}>
            {syncing
              ? "Đang đồng bộ..."
              : lastSyncedAt
                ? `Cập nhật ${String(lastSyncedAt.getHours()).padStart(2, "0")}:${String(lastSyncedAt.getMinutes()).padStart(2, "0")}`
                : "Chưa đồng bộ"}
          </Text>
        </View>
        <TouchableOpacity
          style={{
            width: 36,
            height: 36,
            borderRadius: 12,
            backgroundColor: "#ff5c35",
            justifyContent: "center",
            alignItems: "center",
            shadowColor: "#ff5c35",
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.3,
            shadowRadius: 8,
            elevation: 6,
          }}
          onPress={() => setShowModal(true)}
          activeOpacity={0.8}
        >
          {syncing ? (
            <ActivityIndicator size="small" color="#fff" />
          ) : (
            <Text style={{ color: "#fff", fontSize: 22 }}>+</Text>
          )}
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 110 }}
      >
        
        <View
          style={{
            backgroundColor: "#0d0d0d",
            borderRadius: 22,
            padding: 20,
            marginBottom: 22,
            overflow: "hidden",
          }}
        >
          <View
            style={{
              position: "absolute",
              width: 130,
              height: 130,
              borderRadius: 65,
              backgroundColor: "rgba(255,92,53,0.06)",
              top: -35,
              right: -35,
            }}
          />
          <Text
            style={{
              color: "#888",
              fontSize: 10,
              textTransform: "uppercase",
              letterSpacing: 1,
              marginBottom: 4,
            }}
          >
            TỔNG NGÂN SÁCH
          </Text>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "flex-end",
              marginBottom: 14,
            }}
          >
            <Text
              style={{
                color: "#fff",
                fontSize: 28,
                fontWeight: "800",
                letterSpacing: -1,
              }}
            >
              {fmt(overview.total)}
            </Text>
            <View
              style={{
                backgroundColor:
                  overview.pct > 80
                    ? "rgba(255,92,53,0.15)"
                    : "rgba(16,185,129,0.12)",
                borderRadius: 99,
                paddingHorizontal: 10,
                paddingVertical: 4,
              }}
            >
              <Text
                style={{
                  color: overview.pct > 80 ? "#ff5c35" : "#10b981",
                  fontSize: 12,
                  fontWeight: "700",
                }}
              >
                {overview.pct}% đã dùng
              </Text>
            </View>
          </View>
          <ProgressBar
            pct={overview.pct}
            color={overview.pct > 80 ? "#ff5c35" : "#10b981"}
            track="#2a2a2a"
            h={7}
          />
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              marginTop: 8,
            }}
          >
            <Text style={{ color: "#555", fontSize: 10 }}>
              Đã chi: {fmt(overview.spent)}
            </Text>
            <Text style={{ color: "#555", fontSize: 10 }}>
              Còn lại: {fmt(overview.remain)}
            </Text>
          </View>
        </View>

        
        {budgets.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 40 }}>
            <MaterialCommunityIcons
              name="cash"
              size={36}
              color="#8a8070"
              style={{ marginBottom: 10 }}
            />
            <Text style={{ color: "#8a8070", fontSize: 14, marginBottom: 6 }}>
              Chưa có ngân sách nào
            </Text>
            <TouchableOpacity
              onPress={() => setShowModal(true)}
              activeOpacity={0.8}
            >
              <Text
                style={{ color: "#ff5c35", fontSize: 13, fontWeight: "600" }}
              >
                + Tạo ngân sách đầu tiên
              </Text>
            </TouchableOpacity>
          </View>
        ) : (
          budgets.map((b) => {
            const pct = b.total > 0 ? Math.round((b.spent / b.total) * 100) : 0;
            const isWarn = pct >= 80;
            return (
              <TouchableOpacity
                key={b.id}
                style={{
                  borderWidth: 1.5,
                  borderColor: isWarn ? "rgba(255,92,53,0.25)" : "#2a2a2a",
                  backgroundColor: "#1a1a1a",
                  borderRadius: 17,
                  padding: 15,
                  marginBottom: 12,
                }}
                activeOpacity={0.8}
                onPress={() =>
                  Alert.alert(
                    b.name,
                    `Đã chi: ${fmt(b.spent)}\nTổng: ${fmt(b.total)}\nTỷ lệ: ${pct}%\nCòn lại: ${fmt(b.total - b.spent)}`,
                  )
                }
              >
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "center",
                    gap: 10,
                    marginBottom: 10,
                  }}
                >
                  <View
                    style={{
                      width: 40,
                      height: 40,
                      borderRadius: 12,
                      backgroundColor: "#232323",
                      justifyContent: "center",
                      alignItems: "center",
                    }}
                  >
                    <MaterialCommunityIcons
                      name={b.icon || "shape"}
                      size={18}
                      color="#f5f0e8"
                    />
                  </View>
                  <View style={{ flex: 1 }}>
                    <View
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Text
                        style={{
                          fontSize: 13,
                          fontWeight: "600",
                          color: "#f5f0e8",
                        }}
                      >
                        {b.name}
                      </Text>
                      {isWarn && (
                        <View
                          style={{
                            backgroundColor: "rgba(255,92,53,0.1)",
                            borderRadius: 99,
                            paddingHorizontal: 7,
                            paddingVertical: 2,
                          }}
                        >
                          <Text
                            style={{
                              color: "#ff5c35",
                              fontSize: 9,
                              fontWeight: "600",
                            }}
                          >
                            ⚠ Sắp hết
                          </Text>
                        </View>
                      )}
                    </View>
                    <Text style={{ color: "#888", fontSize: 10, marginTop: 1 }}>
                      {b.period
                        ? PERIODS.find((p) => p.key === b.period)?.label ||
                          b.period
                        : ""}
                    </Text>
                  </View>
                  <View style={{ alignItems: "flex-end" }}>
                    <Text
                      style={{
                        fontSize: 13,
                        fontWeight: "700",
                        color: b.color,
                      }}
                    >
                      {fmt(b.spent)}
                    </Text>
                    <Text style={{ color: "#888", fontSize: 10, marginTop: 1 }}>
                      / {fmt(b.total)}
                    </Text>
                  </View>
                </View>
                <ProgressBar pct={pct} color={b.color} h={5} />
                <Text
                  style={{
                    color: "#666",
                    fontSize: 10,
                    marginTop: 6,
                    textAlign: "right",
                  }}
                >
                  Còn lại {fmt(Math.max(b.total - b.spent, 0))}
                </Text>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>

      <BottomNav active="budget" onPress={nav} />

      
      <Modal visible={showModal} animationType="slide" transparent>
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
                Tạo ngân sách
              </Text>
              <TouchableOpacity
                onPress={() => setShowModal(false)}
                activeOpacity={0.7}
              >
                <MaterialCommunityIcons name="close" size={22} color="#888" />
              </TouchableOpacity>
            </View>

            
            <Text style={lbl}>TÊN NGÂN SÁCH</Text>
            <TextInput
              value={budgetName}
              onChangeText={setBudgetName}
              placeholder="VD: Ăn uống tháng 4"
              placeholderTextColor="#666"
              style={input}
            />

            
            <Text style={lbl}>SỐ TIỀN (VNĐ)</Text>
            <TextInput
              value={targetAmt}
              onChangeText={setTargetAmt}
              placeholder="1.500.000"
              placeholderTextColor="#666"
              keyboardType="numeric"
              style={input}
            />

            
            <Text style={lbl}>CHU KỲ</Text>
            <View style={{ flexDirection: "row", gap: 8, marginBottom: 16 }}>
              {PERIODS.map((p) => (
                <TouchableOpacity
                  key={p.key}
                  onPress={() => setPeriod(p.key)}
                  style={{
                    flex: 1,
                    paddingVertical: 9,
                    borderRadius: 10,
                    alignItems: "center",
                    backgroundColor: period === p.key ? "#ff5c35" : "#232323",
                  }}
                  activeOpacity={0.8}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: period === p.key ? "#fff" : "#888",
                    }}
                  >
                    {p.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            
            <Text style={lbl}>DANH MỤC</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              style={{ marginBottom: 20 }}
            >
              {expenseCats.map((c) => (
                <TouchableOpacity
                  key={c.id}
                  onPress={() => setCatId(c.id)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 99,
                    marginRight: 8,
                    backgroundColor: catId === c.id ? "#ff5c35" : "#232323",
                  }}
                  activeOpacity={0.75}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "500",
                      color: catId === c.id ? "#fff" : "#888",
                    }}
                  >
                    {c.categoryName}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            
            <TouchableOpacity
              onPress={handleCreate}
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
                {saving ? "Đang lưu..." : "Tạo ngân sách →"}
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
const input = {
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
