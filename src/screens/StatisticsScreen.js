import React, { useMemo, useEffect, useState } from "react";
import { View, Text, ScrollView, TouchableOpacity } from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { C, TOP, fmt } from "../theme";
import { DONUT_COLORS } from "../data";
import { useApp } from "../context/AppContext";
import { BottomNav, ProgressBar } from "../components";

export default function StatisticsScreen({ nav }) {
  const { transactions, stats, dashboardSummary, fetchDashboardSummary } =
    useApp();
  const [dashboard, setDashboard] = useState(dashboardSummary);
  useEffect(() => {
    if (!dashboardSummary) {
      fetchDashboardSummary();
    }
  }, [dashboardSummary, fetchDashboardSummary]);

  useEffect(() => {
    setDashboard(dashboardSummary || null);
  }, [dashboardSummary]);
  const realStats = dashboard?.dashboardOverview
    ? {
        thu: dashboard.dashboardOverview.totalIncome || 0,
        chi: dashboard.dashboardOverview.totalExpense || 0,
        balance: dashboard.dashboardOverview.balance || 0,
      }
    : stats;
  const apiTopCats = dashboard?.topExpenseCategories || [];
  const weekData = useMemo(() => {
    const days = ["CN", "T2", "T3", "T4", "T5", "T6", "T7"];
    const acc = days.map((l) => ({ l, thu: 0, chi: 0 }));
    transactions.forEach((tx) => {
      const d = new Date(tx.date + "T00:00:00");
      const dow = d.getDay();
      if (tx.amt > 0) acc[dow].thu += tx.amt / 1_000_000;
      else acc[dow].chi += Math.abs(tx.amt) / 1_000_000;
    });
    return acc;
  }, [transactions]);

  const maxVal = Math.max(...weekData.map((w) => Math.max(w.thu, w.chi)), 1);
  const donutData = useMemo(() => {
    if (apiTopCats.length > 0) {
      const total = apiTopCats.reduce((s, c) => s + (c.amount || 0), 0) || 1;
      return apiTopCats.slice(0, 4).map((c) => ({
        name: c.categoryName,
        pct: Math.round(((c.amount || 0) / total) * 100),
        color: DONUT_COLORS[c.categoryName] || "#475569",
      }));
    }
    const catTotals = {};
    transactions
      .filter((t) => t.amt < 0)
      .forEach((t) => {
        catTotals[t.cat] = (catTotals[t.cat] || 0) + Math.abs(t.amt);
      });
    const total = Object.values(catTotals).reduce((s, v) => s + v, 0) || 1;
    return Object.entries(catTotals)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 4)
      .map(([name, val]) => ({
        name,
        pct: Math.round((val / total) * 100),
        color: DONUT_COLORS[name] || "#475569",
      }));
  }, [transactions, apiTopCats]);

  return (
    <View style={{ flex: 1, backgroundColor: "#0f172a" }}>
      <ExpoStatusBar style="light" />

      
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 20,
          paddingTop: TOP,
          paddingBottom: 10,
        }}
      >
        <Text style={{ color: "#f5f0e8", fontSize: 22, fontWeight: "800" }}>
          Thống Kê
        </Text>
        <View
          style={{
            backgroundColor: "#1e293b",
            borderRadius: 10,
            paddingHorizontal: 12,
            paddingVertical: 7,
          }}
        >
          <Text style={{ color: "#94a3b8", fontSize: 11, fontWeight: "500" }}>
            Tháng này ▼
          </Text>
        </View>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
      >
        
        <View style={{ flexDirection: "row", gap: 10, marginBottom: 16 }}>
          {[
            {
              l: "THU",
              v: (realStats.thu / 1_000_000).toFixed(1) + " tr",
              c: "#10b981",
            },
            {
              l: "CHI",
              v: (realStats.chi / 1_000_000).toFixed(1) + " tr",
              c: "#ff5c35",
            },
            {
              l: "TIẾT KIỆM",
              v: (realStats.balance / 1_000_000).toFixed(1) + " tr",
              c: "#f59e0b",
            },
          ].map((s) => (
            <View
              key={s.l}
              style={{
                flex: 1,
                backgroundColor: "#1e293b",
                borderRadius: 16,
                padding: 13,
              }}
            >
              <Text
                style={{
                  color: "#64748b",
                  fontSize: 9,
                  fontWeight: "700",
                  letterSpacing: 1,
                }}
              >
                {s.l}
              </Text>
              <Text
                style={{
                  fontSize: 15,
                  fontWeight: "800",
                  marginTop: 5,
                  color: s.c,
                }}
              >
                {s.v}
              </Text>
            </View>
          ))}
        </View>

        
        <View
          style={{
            backgroundColor: "#1e293b",
            borderRadius: 20,
            padding: 16,
            marginBottom: 14,
          }}
        >
          <Text
            style={{
              color: "#64748b",
              fontSize: 10,
              fontWeight: "700",
              letterSpacing: 1,
              marginBottom: 14,
            }}
          >
            THU – CHI THEO NGÀY
          </Text>
          <View
            style={{
              flexDirection: "row",
              alignItems: "flex-end",
              height: 90,
              gap: 4,
            }}
          >
            {weekData.map((w, i) => (
              <View key={i} style={{ flex: 1, alignItems: "center" }}>
                <View
                  style={{
                    flexDirection: "row",
                    alignItems: "flex-end",
                    gap: 2,
                    marginBottom: 6,
                  }}
                >
                  <View
                    style={{
                      width: 10,
                      borderRadius: 4,
                      backgroundColor: "#10b981",
                      height: Math.max(
                        (w.thu / maxVal) * 84,
                        w.thu > 0 ? 4 : 0,
                      ),
                    }}
                  />
                  <View
                    style={{
                      width: 10,
                      borderRadius: 4,
                      backgroundColor: "#ff5c35",
                      height: Math.max(
                        (w.chi / maxVal) * 84,
                        w.chi > 0 ? 4 : 0,
                      ),
                    }}
                  />
                </View>
                <Text style={{ color: "#475569", fontSize: 8 }}>{w.l}</Text>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: "row", gap: 14, marginTop: 10 }}>
            {[
              { c: "#10b981", l: "Thu nhập" },
              { c: "#ff5c35", l: "Chi tiêu" },
            ].map((l) => (
              <View
                key={l.l}
                style={{ flexDirection: "row", alignItems: "center", gap: 5 }}
              >
                <View
                  style={{
                    width: 8,
                    height: 8,
                    borderRadius: 99,
                    backgroundColor: l.c,
                  }}
                />
                <Text style={{ color: "#64748b", fontSize: 11 }}>{l.l}</Text>
              </View>
            ))}
          </View>
        </View>

        
        <View
          style={{ backgroundColor: "#1e293b", borderRadius: 20, padding: 16 }}
        >
          <Text
            style={{
              color: "#64748b",
              fontSize: 10,
              fontWeight: "700",
              letterSpacing: 1,
              marginBottom: 14,
            }}
          >
            CƠ CẤU CHI TIÊU
          </Text>
          {donutData.length === 0 ? (
            <View style={{ alignItems: "center", paddingVertical: 20 }}>
              <Text style={{ color: "#475569", fontSize: 13 }}>
                Chưa có dữ liệu chi tiêu
              </Text>
            </View>
          ) : (
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 16 }}
            >
              <View
                style={{
                  width: 90,
                  height: 90,
                  justifyContent: "center",
                  alignItems: "center",
                }}
              >
                <View
                  style={{
                    position: "absolute",
                    width: 90,
                    height: 90,
                    borderRadius: 45,
                    borderWidth: 14,
                    borderColor: "#273348",
                  }}
                />
                <View
                  style={{
                    position: "absolute",
                    width: 90,
                    height: 90,
                    borderRadius: 45,
                    borderWidth: 14,
                    borderTopColor: donutData[0]?.color || "#ff5c35",
                    borderRightColor: donutData[1]?.color || "#3b82f6",
                    borderBottomColor: donutData[2]?.color || "#f59e0b",
                    borderLeftColor: donutData[3]?.color || "#475569",
                    transform: [{ rotate: "-90deg" }],
                  }}
                />
                <View style={{ alignItems: "center" }}>
                  <Text style={{ color: "#94a3b8", fontSize: 8 }}>Tổng</Text>
                  <Text
                    style={{
                      color: "#e2e8f0",
                      fontSize: 10,
                      fontWeight: "700",
                    }}
                  >
                    {(realStats.chi / 1_000_000).toFixed(1)}tr
                  </Text>
                </View>
              </View>
              <View style={{ flex: 1, gap: 10 }}>
                {donutData.map((d) => (
                  <View
                    key={d.name}
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                    }}
                  >
                    <View
                      style={{
                        width: 9,
                        height: 9,
                        borderRadius: 99,
                        backgroundColor: d.color,
                      }}
                    />
                    <View style={{ flex: 1 }}>
                      <View
                        style={{
                          flexDirection: "row",
                          justifyContent: "space-between",
                        }}
                      >
                        <Text style={{ color: "#94a3b8", fontSize: 11 }}>
                          {d.name}
                        </Text>
                        <Text
                          style={{
                            color: "#e2e8f0",
                            fontSize: 12,
                            fontWeight: "700",
                          }}
                        >
                          {d.pct}%
                        </Text>
                      </View>
                      <ProgressBar
                        pct={d.pct}
                        color={d.color}
                        track="#273348"
                        h={4}
                      />
                    </View>
                  </View>
                ))}
              </View>
            </View>
          )}
        </View>
      </ScrollView>

      <BottomNav active="statistics" onPress={nav} />
    </View>
  );
}
