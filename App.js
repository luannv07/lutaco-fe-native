import React, { useState, useEffect, useRef } from "react";
import { View, Text, ActivityIndicator, Animated } from "react-native";

import { AppProvider, useApp } from "./src/context/AppContext";

import LoginScreen from "./src/screens/LoginScreen";
import DashboardScreen from "./src/screens/DashboardScreen";
import AddTransactionScreen from "./src/screens/AddTransactionScreen";
import StatisticsScreen from "./src/screens/StatisticsScreen";
import TransactionsScreen from "./src/screens/TransactionsScreen";
import BudgetScreen from "./src/screens/BudgetScreen";
import ProfileScreen from "./src/screens/ProfileScreen";
// test
function GlobalLoadingOverlay({ visible, loadingHint }) {
  const fade = useRef(new Animated.Value(0)).current;
  const breathe = useRef(new Animated.Value(0)).current;
  const [elapsedSec, setElapsedSec] = useState(0);

  useEffect(() => {
    if (!visible) {
      fade.setValue(0);
      setElapsedSec(0);
      return;
    }
    Animated.timing(fade, {
      toValue: 1,
      duration: 180,
      useNativeDriver: true,
    }).start();
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(breathe, {
          toValue: 1,
          duration: 760,
          useNativeDriver: true,
        }),
        Animated.timing(breathe, {
          toValue: 0,
          duration: 760,
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [visible, fade, breathe]);

  useEffect(() => {
    if (!visible) return;
    const timer = setInterval(() => {
      setElapsedSec((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(timer);
  }, [visible]);

  if (!visible) return null;

  const cardScale = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [0.985, 1],
  });

  const cardOpacity = breathe.interpolate({
    inputRange: [0, 1],
    outputRange: [0.92, 1],
  });

  const activeMessage =
    loadingHint ||
    [
      "Đang chuẩn bị dữ liệu...",
      "Đang đồng bộ giao dịch...",
      "Đang tải danh mục và ngân sách...",
      "Sắp xong, vui lòng chờ thêm một chút...",
    ][Math.floor(elapsedSec / 3) % 4];

  return (
    <Animated.View
      style={{
        position: "absolute",
        top: 0,
        right: 0,
        bottom: 0,
        left: 0,
        zIndex: 100,
        elevation: 100,
        backgroundColor: "rgba(8,10,14,0.82)",
        alignItems: "center",
        justifyContent: "center",
        paddingHorizontal: 24,
        opacity: fade,
      }}
    >
      <Animated.View
        style={{
          width: "100%",
          maxWidth: 320,
          backgroundColor: "#12151c",
          borderRadius: 18,
          borderWidth: 1,
          borderColor: "#2a2f3a",
          paddingVertical: 18,
          paddingHorizontal: 16,
          alignItems: "center",
          gap: 8,
          opacity: cardOpacity,
          transform: [{ scale: cardScale }],
        }}
      >
        <ActivityIndicator color="#ff5c35" size="large" />
        <Text style={{ color: "#d4dae3", fontSize: 13, fontWeight: "700" }}>
          {activeMessage}
        </Text>
        <Text style={{ color: "#8f98a6", fontSize: 11, textAlign: "center" }}>
          {elapsedSec < 6
            ? "Hệ thống vẫn đang hoạt động"
            : "Dữ liệu có thể lớn hoặc mạng đang chậm, vui lòng chờ"}
        </Text>
      </Animated.View>
    </Animated.View>
  );
}
function Navigator() {
  const { loading, user, loadingHint } = useApp();
  const [screen, setScreen] = useState(null);
  const [navLoading, setNavLoading] = useState(false);
  useEffect(() => {
    if (!loading) {
      setScreen(user ? "dashboard" : "login");
    }
  }, [loading, user]);

  const nav = (to) => {
    if (to === screen) return;
    setNavLoading(true);
    setTimeout(() => {
      setScreen(to);
    }, 36);
  };

  useEffect(() => {
    if (!screen) return;
    const timer = setTimeout(() => {
      setNavLoading(false);
    }, 260);
    return () => clearTimeout(timer);
  }, [screen]);

  if (loading || screen === null) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#0d0d0d",
          justifyContent: "center",
          alignItems: "center",
        }}
      >
        <ActivityIndicator color="#ff5c35" size="large" />
      </View>
    );
  }

  let screenNode;
  switch (screen) {
    case "login":
      screenNode = <LoginScreen nav={nav} />;
      break;
    case "dashboard":
      screenNode = <DashboardScreen nav={nav} />;
      break;
    case "add":
      screenNode = <AddTransactionScreen nav={nav} />;
      break;
    case "statistics":
      screenNode = <StatisticsScreen nav={nav} />;
      break;
    case "transactions":
      screenNode = <TransactionsScreen nav={nav} />;
      break;
    case "budget":
      screenNode = <BudgetScreen nav={nav} />;
      break;
    case "profile":
      screenNode = <ProfileScreen nav={nav} />;
      break;
    default:
      screenNode = <LoginScreen nav={nav} />;
      break;
  }

  return (
    <View style={{ flex: 1 }}>
      {screenNode}
      <GlobalLoadingOverlay visible={navLoading} loadingHint={loadingHint} />
    </View>
  );
}
export default function App() {
  return (
    <AppProvider>
      <Navigator />
    </AppProvider>
  );
}
