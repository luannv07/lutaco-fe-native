import React, { useCallback, useEffect, useMemo, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Linking,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { C, TOP, fmt, fmtSigned, formatDateTime } from "../theme";
import { useApp } from "../context/AppContext";
import { BottomNav } from "../components";

const PERIOD_OPTIONS = [
  { key: "LAST_7_DAYS", label: "7 ngày" },
  { key: "LAST_1_MONTH", label: "1 tháng" },
  { key: "LAST_3_MONTHS", label: "3 tháng" },
  { key: "LAST_1_YEAR", label: "1 năm" },
  { key: "ALL_TIME", label: "Toàn bộ" },
];

export default function DashboardScreen({ nav }) {
  const {
    transactions,
    stats,
    dashboardSummary,
    user,
    fetchDashboardSummary,
    fetchTransactions,
    fetchBudgets,
    fetchWallets,
    fetchCategories,
    exportBasicReport,
    exportAdvancedReport,
    activatePremiumTrial,
  } = useApp();
  const [now, setNow] = useState(() => new Date());
  const [refreshing, setRefreshing] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [upgradingPremium, setUpgradingPremium] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState("LAST_1_MONTH");
  const [summaryLoading, setSummaryLoading] = useState(false);
  useEffect(() => {
    let alive = true;

    const loadSummary = async () => {
      setSummaryLoading(true);
      try {
        await fetchDashboardSummary?.(false, selectedPeriod);
      } finally {
        if (alive) setSummaryLoading(false);
      }
    };

    loadSummary();
    return () => {
      alive = false;
    };
  }, [fetchDashboardSummary, selectedPeriod]);

  useEffect(() => {
    const timer = setInterval(() => setNow(new Date()), 30000);
    return () => clearInterval(timer);
  }, []);

  const localeDateTime = useMemo(() => {
    const dd = String(now.getDate()).padStart(2, "0");
    const mm = String(now.getMonth() + 1).padStart(2, "0");
    const yyyy = now.getFullYear();
    const hh = String(now.getHours()).padStart(2, "0");
    const min = String(now.getMinutes()).padStart(2, "0");
    return `${dd}/${mm}/${yyyy} ${hh}:${min}`;
  }, [now]);
  const recent = transactions.slice(0, 3);

  const overview = useMemo(() => {
    const raw = dashboardSummary?.dashboardOverview;
    const totalIncome = Number(raw?.totalIncome);
    const totalExpense = Number(raw?.totalExpense);
    const balance = Number(raw?.balance);

    const hasServerOverview =
      Number.isFinite(totalIncome) &&
      Number.isFinite(totalExpense) &&
      Number.isFinite(balance);

    if (hasServerOverview) {
      return {
        balance,
        thu: totalIncome,
        chi: totalExpense,
      };
    }

    return {
      balance: stats.balance,
      thu: stats.thu,
      chi: stats.chi,
    };
  }, [dashboardSummary, stats.balance, stats.chi, stats.thu]);

  const handleRefresh = useCallback(async () => {
    if (refreshing) return;
    setRefreshing(true);
    await Promise.allSettled([
      fetchTransactions({ page: 1, size: 10, append: false }),
      fetchBudgets({ page: 1, size: 10 }),
      fetchWallets({ page: 1, size: 10 }),
      fetchCategories({ page: 1, size: 10 }),
      fetchDashboardSummary(true, selectedPeriod),
    ]);
    setRefreshing(false);
  }, [
    refreshing,
    fetchTransactions,
    fetchBudgets,
    fetchWallets,
    fetchCategories,
    fetchDashboardSummary,
    selectedPeriod,
  ]);

  const handleExportReport = useCallback(async () => {
    if (exporting) return;
    setExporting(true);
    const runner =
      user?.plan === "PREMIUM" ? exportAdvancedReport : exportBasicReport;
    const res = await runner(selectedPeriod);
    setExporting(false);

    if (res?.ok) {
      Alert.alert(
        "✅ Xuất thành công",
        `Báo cáo theo kỳ ${PERIOD_OPTIONS.find((p) => p.key === selectedPeriod)?.label || selectedPeriod} đã được tạo.`,
      );
      return;
    }

    Alert.alert("Lỗi", res?.msg || "Không thể xuất báo cáo");
  }, [
    exportAdvancedReport,
    exportBasicReport,
    exporting,
    selectedPeriod,
    user,
  ]);

  const handleUpgradePremium = useCallback(async () => {
    if (upgradingPremium) return;
    setUpgradingPremium(true);
    const res = await activatePremiumTrial();
    setUpgradingPremium(false);

    if (!res?.ok) {
      Alert.alert("Lỗi", res?.msg || "Không thể nâng cấp Premium");
      return;
    }

    if (res?.url) {
      const canOpen = await Linking.canOpenURL(res.url);
      if (canOpen) {
        await Linking.openURL(res.url);
        Alert.alert("Thanh toán Premium", "Đã mở trang thanh toán Premium.");
        return;
      }
    }

    Alert.alert("Premium", res?.msg || "Đã gửi yêu cầu nâng cấp Premium");
  }, [activatePremiumTrial, upgradingPremium]);
  const showLoading = refreshing || summaryLoading;

  return (
    <View style={{ flex: 1, backgroundColor: "#0d0d0d" }}>
      <ExpoStatusBar style="light" />

      
      {showLoading ? (
        <View
          pointerEvents="none"
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: "rgba(13,13,13,0.35)",
            zIndex: 20,
            justifyContent: "center",
            alignItems: "center",
            paddingHorizontal: 24,
          }}
        >
          <View
            style={{
              backgroundColor: "rgba(26,26,26,0.9)",
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "#2a2a2a",
              paddingVertical: 14,
              paddingHorizontal: 16,
              alignItems: "center",
              minWidth: 180,
            }}
          >
            <ActivityIndicator size="small" color="#ff5c35" />
            <Text
              style={{
                color: "#f5f0e8",
                fontSize: 12,
                fontWeight: "600",
                marginTop: 10,
                textAlign: "center",
              }}
            >
              {summaryLoading
                ? "Đang cập nhật tổng quan..."
                : "Đang tải dữ liệu..."}
            </Text>
          </View>
        </View>
      ) : null}

      
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          paddingHorizontal: 22,
          paddingTop: TOP,
          paddingBottom: 6,
        }}
      >
        <Text style={{ color: "#f5f0e8", fontSize: 13, fontWeight: "500" }}>
          {localeDateTime}
        </Text>
        <View style={{ flexDirection: "row", gap: 5 }}>
          {[0, 1, 2].map((i) => (
            <View
              key={i}
              style={{
                width: 5,
                height: 5,
                borderRadius: 99,
                backgroundColor: "#f5f0e8",
                opacity: i === 2 ? 0.3 : 1,
              }}
            />
          ))}
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
      >
        
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: 2,
          }}
        >
          <Text style={{ color: "#888", fontSize: 13 }}>Xin chào, 👋</Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <TouchableOpacity
              onPress={handleExportReport}
              activeOpacity={0.75}
              disabled={exporting}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: "#1a1a1a",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: "#2a2a2a",
              }}
            >
              {exporting ? (
                <ActivityIndicator size="small" color="#ff5c35" />
              ) : (
                <MaterialCommunityIcons
                  name="file-export-outline"
                  size={18}
                  color="#f5f0e8"
                />
              )}
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleRefresh}
              activeOpacity={0.75}
              disabled={refreshing}
              style={{
                width: 34,
                height: 34,
                borderRadius: 10,
                backgroundColor: "#1a1a1a",
                justifyContent: "center",
                alignItems: "center",
                borderWidth: 1,
                borderColor: "#2a2a2a",
              }}
            >
              {refreshing ? (
                <ActivityIndicator size="small" color="#ff5c35" />
              ) : (
                <MaterialCommunityIcons
                  name="refresh"
                  size={18}
                  color="#f5f0e8"
                />
              )}
            </TouchableOpacity>
          </View>
        </View>
        <Text
          style={{
            color: "#f5f0e8",
            fontSize: 20,
            fontWeight: "700",
            marginBottom: 12,
          }}
        >
          {user?.name || "Người dùng"}
        </Text>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={{ gap: 8, marginBottom: 12 }}
        >
          {PERIOD_OPTIONS.map((period) => {
            const active = selectedPeriod === period.key;
            return (
              <TouchableOpacity
                key={period.key}
                onPress={() => setSelectedPeriod(period.key)}
                disabled={summaryLoading}
                style={{
                  paddingHorizontal: 12,
                  paddingVertical: 7,
                  borderRadius: 999,
                  backgroundColor: active ? "#ff5c35" : "#1a1a1a",
                  borderWidth: 1,
                  borderColor: active ? "#ff5c35" : "#2a2a2a",
                }}
                activeOpacity={0.8}
              >
                <Text
                  style={{
                    color: active ? "#fff" : "#b4bcc8",
                    fontSize: 11,
                    fontWeight: "700",
                  }}
                >
                  {period.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {user?.plan !== "PREMIUM" && (
          <TouchableOpacity
            style={{
              backgroundColor: "#1a1a1a",
              borderRadius: 14,
              borderWidth: 1,
              borderColor: "#2a2a2a",
              paddingVertical: 11,
              paddingHorizontal: 12,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
              marginBottom: 16,
            }}
            activeOpacity={0.8}
            onPress={handleUpgradePremium}
            disabled={upgradingPremium}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <MaterialCommunityIcons
                name="crown-outline"
                size={16}
                color="#f59e0b"
              />
              <Text
                style={{ color: "#f5f0e8", fontSize: 12, fontWeight: "700" }}
              >
                Nâng cấp Premium để xuất báo cáo nâng cao
              </Text>
            </View>
            {upgradingPremium ? (
              <ActivityIndicator size="small" color="#f59e0b" />
            ) : (
              <MaterialCommunityIcons
                name="chevron-right"
                size={18}
                color="#888"
              />
            )}
          </TouchableOpacity>
        )}

        
        <TouchableOpacity
          style={{
            backgroundColor: "#ff5c35",
            borderRadius: 22,
            padding: 22,
            marginBottom: 24,
            overflow: "hidden",
            shadowColor: "#ff5c35",
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.35,
            shadowRadius: 16,
            elevation: 10,
          }}
          activeOpacity={0.92}
          onPress={() => nav("statistics")}
        >
          <View
            style={{
              position: "absolute",
              width: 180,
              height: 180,
              borderRadius: 90,
              backgroundColor: "rgba(255,255,255,0.08)",
              top: -50,
              right: -50,
            }}
          />
          <View
            style={{
              position: "absolute",
              width: 100,
              height: 100,
              borderRadius: 50,
              backgroundColor: "rgba(255,255,255,0.05)",
              bottom: -30,
              left: 30,
            }}
          />
          <Text
            style={{
              color: "rgba(255,255,255,0.75)",
              fontSize: 12,
              marginBottom: 6,
            }}
          >
            Số dư hiện tại
          </Text>
          <Text
            style={{
              color: "#fff",
              fontSize: 32,
              fontWeight: "800",
              letterSpacing: -1,
              marginBottom: 18,
            }}
          >
            {fmtSigned(overview.balance)}
          </Text>
          <View
            style={{ flexDirection: "row", justifyContent: "space-between" }}
          >
            <View>
              <Text style={{ color: "rgba(255,255,255,0.65)", fontSize: 11 }}>
                ↑ Thu nhập
              </Text>
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "600",
                  fontSize: 14,
                  marginTop: 3,
                }}
              >
                {fmt(overview.thu)}
              </Text>
            </View>
            <View style={{ alignItems: "flex-end" }}>
              <Text style={{ color: "rgba(255,255,255,0.65)", fontSize: 11 }}>
                ↓ Chi tiêu
              </Text>
              <Text
                style={{
                  color: "#fff",
                  fontWeight: "600",
                  fontSize: 14,
                  marginTop: 3,
                }}
              >
                {fmt(overview.chi)}
              </Text>
            </View>
          </View>
        </TouchableOpacity>

        
        <TouchableOpacity
          style={{
            backgroundColor: "#1a1a1a",
            borderRadius: 16,
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "center",
            gap: 10,
            marginBottom: 24,
            borderWidth: 1,
            borderColor: "#2a2a2a",
            borderStyle: "dashed",
          }}
          onPress={() => nav("add")}
          activeOpacity={0.75}
        >
          <View
            style={{
              width: 30,
              height: 30,
              borderRadius: 10,
              backgroundColor: "#ff5c35",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MaterialCommunityIcons name="plus" size={18} color="#fff" />
          </View>
          <Text style={{ color: "#888", fontSize: 14, fontWeight: "500" }}>
            Thêm giao dịch mới
          </Text>
        </TouchableOpacity>

        
        <Text
          style={{
            color: "#555",
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 2,
            marginBottom: 12,
          }}
        >
          GIAO DỊCH GẦN ĐÂY
        </Text>

        
        {recent.length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 30 }}>
            <MaterialCommunityIcons
              name="cash-minus"
              size={32}
              color="#555"
              style={{ marginBottom: 8 }}
            />
            <Text style={{ color: "#555", fontSize: 13 }}>
              Chưa có giao dịch nào
            </Text>
          </View>
        ) : (
          recent.map((tx) => (
            <TouchableOpacity
              key={tx.id}
              style={{
                backgroundColor: "#1a1a1a",
                borderRadius: 16,
                padding: 13,
                flexDirection: "row",
                alignItems: "center",
                gap: 12,
                marginBottom: 9,
              }}
              activeOpacity={0.75}
              onPress={() => nav("transactions")}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 12,
                  backgroundColor: "#252525",
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <MaterialCommunityIcons
                  name={tx.icon || "shape"}
                  size={18}
                  color="#fff"
                />
              </View>
              <View style={{ flex: 1 }}>
                <Text
                  style={{ color: "#f5f0e8", fontSize: 13, fontWeight: "500" }}
                >
                  {tx.name}
                </Text>
                <Text style={{ color: "#555", fontSize: 11, marginTop: 1 }}>
                  {formatDateTime(tx.date, tx.time)}
                </Text>
              </View>
              <Text
                style={{
                  fontSize: 14,
                  fontWeight: "700",
                  color: tx.amt < 0 ? "#ff5c35" : "#10b981",
                }}
              >
                {tx.amt > 0 ? "+" : "−"}
                {fmt(tx.amt)}
              </Text>
            </TouchableOpacity>
          ))
        )}

        {transactions.length > 3 && (
          <TouchableOpacity
            style={{ alignItems: "center", paddingVertical: 12 }}
            onPress={() => nav("transactions")}
            activeOpacity={0.7}
          >
            <Text style={{ color: "#ff5c35", fontSize: 13, fontWeight: "600" }}>
              Xem tất cả →
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      <BottomNav active="dashboard" onPress={nav} />
    </View>
  );
}
