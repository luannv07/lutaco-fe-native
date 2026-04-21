import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { C } from "../theme";
export function ProgressBar({ pct, color, h = 6, track = "#2a2a2a" }) {
  return (
    <View
      style={{
        height: h,
        backgroundColor: track,
        borderRadius: 99,
        overflow: "hidden",
      }}
    >
      <View
        style={{
          width: `${Math.min(pct, 100)}%`,
          height: "100%",
          backgroundColor: color,
          borderRadius: 99,
        }}
      />
    </View>
  );
}
const TABS = [
  { key: "dashboard", icon: "home", lbl: "TỔNG QUAN" },
  { key: "statistics", icon: "chart-bar", lbl: "THỐNG KÊ" },
  { key: "transactions", icon: "file-document-outline", lbl: "GIAO DỊCH" },
  { key: "budget", icon: "credit-card-outline", lbl: "NGÂN SÁCH" },
  { key: "profile", icon: "account-outline", lbl: "HỒ SƠ" },
];

const NAV_BG = {
  dashboard: "#0d0d0d",
  statistics: "#0f172a",
  transactions: "#0d0d0d",
  budget: "#0d0d0d",
  profile: "#0d0d0d",
};
const NAV_BORDER = {
  dashboard: "#2a2a2a",
  statistics: "#1e293b",
  transactions: "#2a2a2a",
  budget: "#2a2a2a",
  profile: "#2a2a2a",
};
const NAV_ACCENT = {
  dashboard: "#ff5c35",
  statistics: "#3b82f6",
  transactions: "#ff5c35",
  budget: "#ff5c35",
  profile: "#ff5c35",
};
const NAV_LBL = {
  dashboard: "#888",
  statistics: "#94a3b8",
  transactions: "#888",
  budget: "#888",
  profile: "#888",
};
export function BottomNav({ active, onPress }) {
  const androidBottomInset = Platform.OS === "android" ? 28 : 0;

  return (
    <View
      style={[
        styles.nav,
        {
          backgroundColor: NAV_BG[active] || "#0d0d0d",
          borderTopColor: NAV_BORDER[active] || "#2a2a2a",
          paddingBottom: (Platform.OS === "ios" ? 28 : 12) + androidBottomInset,
        },
      ]}
    >
      {TABS.map((t) => {
        const on = t.key === active;
        const accent = NAV_ACCENT[active] || "#ff5c35";
        return (
          <TouchableOpacity
            key={t.key}
            style={styles.item}
            onPress={() => onPress(t.key)}
            activeOpacity={0.7}
          >
            <View style={[styles.icon, on && { backgroundColor: accent }]}>
              <MaterialCommunityIcons name={t.icon} size={17} color="#fff" />
            </View>
            <Text
              style={[
                styles.lbl,
                { color: on ? accent : NAV_LBL[active] || "#888" },
              ]}
            >
              {t.lbl}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  nav: {
    flexDirection: "row",
    borderTopWidth: 1,
    paddingTop: 10,
  },
  item: { flex: 1, alignItems: "center", gap: 3 },
  icon: {
    width: 32,
    height: 32,
    borderRadius: 10,
    justifyContent: "center",
    alignItems: "center",
  },
  lbl: { fontSize: 8, fontWeight: "600", letterSpacing: 0.3 },
});
