import { Platform, StatusBar } from "react-native";

export const C = {
  accent: "#ff5c35",
  green: "#10b981",
  blue: "#3b82f6",
  yellow: "#f59e0b",
  ink: "#0d0d0d",
  cream: "#1a1a1a",
  sand: "#232323",
  muted: "#888888",
  dark: "#0d0d0d",
  dark1: "#1a1a1a",
  darkBdr: "#2a2a2a",
  text: "#f5f0e8",
  subtext: "#888888",
  surface: "#1a1a1a",
  surface2: "#232323",
  navy: "#0f172a",
  navy1: "#1e293b",
  navy2: "#273348",
};

export const TOP =
  Platform.OS === "ios" ? 54 : (StatusBar.currentHeight || 24) + 10;

export const fmt = (n) => Math.abs(n).toLocaleString("vi-VN") + " ₫";
export const fmtSigned = (n) =>
  `${Number(n) < 0 ? "-" : ""}${Math.abs(Number(n || 0)).toLocaleString("vi-VN")} ₫`;
export const toDateKey = (d = new Date()) => {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};
export const dateLabel = (key) => {
  const today = toDateKey(new Date());
  const yesterday = toDateKey(new Date(Date.now() - 86400000));
  if (key === today) return "Hôm nay";
  if (key === yesterday) return "Hôm qua";
  const [y, m, d] = key.split("-");
  return `${d}/${m}/${y}`;
};

export const formatDateTime = (dateKey = "", time = "00:00") => {
  const [y = "0000", m = "00", d = "00"] = String(dateKey).split("-");
  const [hh = "00", mm = "00"] = String(time).split(":");
  return `${d}/${m}/${y} ${hh.padStart(2, "0")}:${mm.padStart(2, "0")}`;
};
