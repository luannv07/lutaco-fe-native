import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import DateTimePicker from "@react-native-community/datetimepicker";
import { C, TOP, toDateKey } from "../theme";
import { NUMPAD_KEYS } from "../data";
import { useApp } from "../context/AppContext";
import { categoryApi } from "../services/api";

const CAT_PAGE_SIZE = 10;

function flattenCategoryTree(nodes = []) {
  const rows = [];
  nodes.forEach((parent) => {
    rows.push({
      ...parent,
      _level: 0,
      _rowKey: `p-${parent.id}`,
      _displayName: parent.categoryName,
    });

    (parent.children || []).forEach((child) => {
      rows.push({
        ...child,
        _level: 1,
        _parentName: parent.categoryName,
        _rowKey: `c-${parent.id}-${child.id}`,
        _displayName: `${parent.categoryName} / ${child.categoryName}`,
      });
    });
  });
  return rows;
}

function mergeUniqueRows(prev, next) {
  const map = new Map();
  [...prev, ...next].forEach((item) => {
    const key = `${item.parentId || "root"}-${item.id}-${item._level || 0}`;
    map.set(key, item);
  });
  return Array.from(map.values());
}

function catIcon(name = "") {
  const n = name.toLowerCase();
  if (n.includes("ăn") || n.includes("food")) return "silverware-fork-knife";
  if (n.includes("di chuyển") || n.includes("xe")) return "car-side";
  if (n.includes("mua") || n.includes("shopping")) return "shopping";
  if (n.includes("nhà") || n.includes("điện")) return "home";
  if (n.includes("giải trí") || n.includes("netflix")) return "movie-open";
  if (n.includes("sức khỏe")) return "medical-bag";
  if (n.includes("coffee") || n.includes("cà phê")) return "coffee";
  if (n.includes("thu nhập") || n.includes("lương")) return "cash";
  return "shape";
}

function catBg(type = "") {
  return type === "INCOME" ? "#eefaf5" : "#fff3ee";
}

function isToday(d) {
  const today = new Date();
  return (
    d.getFullYear() === today.getFullYear() &&
    d.getMonth() === today.getMonth() &&
    d.getDate() === today.getDate()
  );
}

export default function AddTransactionScreen({ nav }) {
  const { addTransaction, wallets, categories } = useApp();

  const [type, setType] = useState("chi");
  const [amt, setAmt] = useState("");
  const [catObj, setCatObj] = useState(null);
  const [note, setNote] = useState("");
  const [saving, setSaving] = useState(false);
  const [walletId, setWalletId] = useState(wallets[0]?.id || null);
  const [catOpen, setCatOpen] = useState(false);
  const [catQuery, setCatQuery] = useState("");
  const [catRows, setCatRows] = useState([]);
  const [catPage, setCatPage] = useState(1);
  const [catHasMore, setCatHasMore] = useState(true);
  const [catLoading, setCatLoading] = useState(false);
  const catLoadingRef = useRef(false);
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);

  const availableCategories = useMemo(() => {
    const categoryType = type === "chi" ? "EXPENSE" : "INCOME";
    return categories.filter(
      (c) => !c.categoryType || c.categoryType?.value === categoryType,
    );
  }, [categories, type]);

  const fetchCategoryRows = async ({
    page = 1,
    append = false,
    query = "",
  }) => {
    if (catLoadingRef.current) return;
    catLoadingRef.current = true;
    setCatLoading(true);
    try {
      const categoryType = type === "chi" ? "EXPENSE" : "INCOME";
      const request = {
        page,
        size: CAT_PAGE_SIZE,
        categoryType,
      };
      const q = query.trim();
      if (q) request.categoryName = q;

      const res = await categoryApi.list(request);
      const content = Array.isArray(res?.content) ? res.content : [];
      const rows = flattenCategoryTree(content);
      const totalPages = Number(res?.totalPages || 1);

      setCatRows((prev) => (append ? mergeUniqueRows(prev, rows) : rows));
      setCatPage(page);
      setCatHasMore(page < totalPages);
    } catch {
      const fallbackRows = flattenCategoryTree(availableCategories);
      setCatRows(fallbackRows);
      setCatPage(1);
      setCatHasMore(false);
    } finally {
      setCatLoading(false);
      catLoadingRef.current = false;
    }
  };

  const handleCategoryScroll = (e) => {
    if (catLoadingRef.current || !catHasMore) return;
    const { layoutMeasurement, contentOffset, contentSize } = e.nativeEvent;
    const distanceFromBottom =
      contentSize.height - (layoutMeasurement.height + contentOffset.y);
    if (distanceFromBottom < 48) {
      fetchCategoryRows({
        page: catPage + 1,
        append: true,
        query: catQuery,
      });
    }
  };

  useEffect(() => {
    if (!walletId && wallets[0]?.id) {
      setWalletId(wallets[0].id);
    }
  }, [wallets, walletId]);

  useEffect(() => {
    if (catRows.length === 0) {
      setCatObj(null);
      return;
    }
    setCatObj(
      (current) => catRows.find((c) => c.id === current?.id) || catRows[0],
    );
  }, [catRows]);

  useEffect(() => {
    setCatOpen(false);
    setCatQuery("");
    const fallbackRows = flattenCategoryTree(availableCategories);
    setCatRows(fallbackRows);
    setCatPage(1);
    setCatHasMore(false);
  }, [type, availableCategories]);

  useEffect(() => {
    if (!catOpen) return;
    const timer = setTimeout(() => {
      fetchCategoryRows({ page: 1, append: false, query: catQuery });
    }, 280);
    return () => clearTimeout(timer);
  }, [catQuery, catOpen]);

  const handleNum = (key) => {
    if (key === "⌫") {
      setAmt((p) => p.slice(0, -1));
      return;
    }
    setAmt((p) => {
      if (p === "" && key === "000") return p;
      const next = p + key;
      return next.length > 11 ? p : next;
    });
  };

  const display = amt ? Number(amt).toLocaleString("vi-VN") : "0";

  const save = async () => {
    if (!amt || Number(amt) === 0) {
      Alert.alert("Thông báo", "Vui lòng nhập số tiền!");
      return;
    }
    setSaving(true);
    const now = date;
    const dateKey = toDateKey(now);
    const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const finalAmt = type === "chi" ? -Number(amt) : Number(amt);

    if (!catObj?.id) {
      Alert.alert("Thông báo", "Vui lòng chọn danh mục!");
      setSaving(false);
      return;
    }

    const res = await addTransaction({
      name: note.trim() || catObj.categoryName,
      cat: catObj.categoryName,
      icon: catIcon(catObj.categoryName),
      bg: catBg(catObj.categoryType?.value),
      amt: finalAmt,
      date: dateKey,
      time,
      categoryId: catObj.id,
      walletId: walletId || wallets[0]?.id,
    });
    setSaving(false);

    if (res?.ok === false) {
      Alert.alert("Lỗi", res.msg || "Không thể lưu giao dịch");
      return;
    }

    Alert.alert(
      "✅ Đã lưu!",
      `${type === "chi" ? "Chi tiêu" : "Thu nhập"}: ${Number(amt).toLocaleString("vi-VN")} ₫\nDanh mục: ${catObj.categoryName}`,
      [{ text: "OK", onPress: () => nav("dashboard") }],
    );
    setAmt("");
    setNote("");
    setDate(new Date());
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
          paddingBottom: 10,
        }}
      >
        <TouchableOpacity
          style={{
            width: 38,
            height: 38,
            borderRadius: 12,
            backgroundColor: "#1a1a1a",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={() => nav("dashboard")}
          activeOpacity={0.7}
        >
          <MaterialCommunityIcons name="arrow-left" size={18} color="#f5f0e8" />
        </TouchableOpacity>
        <Text style={{ fontSize: 17, fontWeight: "700", color: "#f5f0e8" }}>
          Giao dịch mới
        </Text>
        <View style={{ width: 38 }} />
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        keyboardShouldPersistTaps="handled"
      >
        
        <View
          style={{
            flexDirection: "row",
            backgroundColor: "#1a1a1a",
            borderRadius: 14,
            padding: 4,
            marginBottom: 20,
            gap: 4,
          }}
        >
          {["chi", "thu"].map((t) => (
            <TouchableOpacity
              key={t}
              style={{
                flex: 1,
                paddingVertical: 10,
                borderRadius: 10,
                alignItems: "center",
                backgroundColor:
                  type === t
                    ? t === "chi"
                      ? "#ff5c35"
                      : "#10b981"
                    : "transparent",
              }}
              onPress={() => setType(t)}
              activeOpacity={0.8}
            >
              <Text
                style={{
                  fontSize: 13,
                  fontWeight: "600",
                  color: type === t ? "#fff" : "#888",
                }}
              >
                {t === "chi" ? "Chi tiêu" : "Thu nhập"}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        
        <View
          style={{
            backgroundColor: "#1a1a1a",
            borderWidth: 1,
            borderColor: "#2a2a2a",
            borderRadius: 20,
            padding: 22,
            marginBottom: 14,
            alignItems: "center",
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 2 },
            shadowOpacity: 0.06,
            shadowRadius: 12,
            elevation: 3,
          }}
        >
          <Text style={{ color: "#888", fontSize: 12, marginBottom: 8 }}>
            Số tiền (VNĐ)
          </Text>
          <Text
            style={{
              fontSize: 38,
              fontWeight: "800",
              letterSpacing: -2,
              color: type === "chi" ? "#ff5c35" : "#10b981",
              opacity: amt ? 1 : 0.3,
            }}
          >
            {display}
          </Text>
          <Text style={{ color: "#666", fontSize: 11, marginTop: 4 }}>₫</Text>
        </View>

        
        <View style={{ marginBottom: 16, gap: 8 }}>
          {NUMPAD_KEYS.map((row, ri) => (
            <View key={ri} style={{ flexDirection: "row", gap: 8 }}>
              {row.map((key) => (
                <TouchableOpacity
                  key={key}
                  style={{
                    flex: 1,
                    backgroundColor: "#1a1a1a",
                    borderWidth: 1,
                    borderColor: "#2a2a2a",
                    borderRadius: 14,
                    paddingVertical: 16,
                    alignItems: "center",
                    shadowColor: "#000",
                    shadowOffset: { width: 0, height: 1 },
                    shadowOpacity: 0.06,
                    shadowRadius: 6,
                    elevation: 2,
                  }}
                  onPress={() => handleNum(key)}
                  activeOpacity={0.65}
                >
                  <Text
                    style={{
                      fontSize: key === "⌫" ? 20 : 22,
                      fontWeight: "700",
                      color: key === "⌫" ? "#888" : "#f5f0e8",
                    }}
                  >
                    {key}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          ))}
        </View>

        
        <View
          style={{
            backgroundColor: "#1a1a1a",
            borderWidth: 1,
            borderColor: "#2a2a2a",
            borderRadius: 14,
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 2,
          }}
        >
          <MaterialCommunityIcons
            name="note-text-outline"
            size={18}
            color="#f5f0e8"
          />
          <TextInput
            style={{ flex: 1, fontSize: 14, color: "#f5f0e8" }}
            placeholder="Ghi chú (tuỳ chọn)..."
            placeholderTextColor="#666"
            value={note}
            onChangeText={setNote}
          />
        </View>

        
        <TouchableOpacity
          style={{
            backgroundColor: "#1a1a1a",
            borderWidth: 1,
            borderColor: "#2a2a2a",
            borderRadius: 14,
            padding: 14,
            flexDirection: "row",
            alignItems: "center",
            gap: 12,
            marginBottom: 10,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 8,
            elevation: 2,
          }}
          onPress={() => setShowDatePicker(true)}
          activeOpacity={0.75}
        >
          <MaterialCommunityIcons
            name="calendar-outline"
            size={18}
            color="#f5f0e8"
          />
          <View style={{ flex: 1 }}>
            <Text
              style={{
                color: "#888",
                fontSize: 10,
                fontWeight: "600",
                letterSpacing: 1,
              }}
            >
              NGÀY
            </Text>
            <Text
              style={{
                color: "#f5f0e8",
                fontSize: 14,
                fontWeight: "500",
                marginTop: 2,
              }}
            >
              {date.toLocaleDateString("vi-VN")}
              {isToday(date) ? " – Hôm nay" : ""}
            </Text>
          </View>
          <MaterialCommunityIcons
            name="pencil-outline"
            size={15}
            color="#888"
          />
        </TouchableOpacity>

        {showDatePicker && (
          <DateTimePicker
            value={date}
            mode="date"
            display="default"
            maximumDate={new Date()}
            onChange={(event, selected) => {
              setShowDatePicker(false);
              if (selected) setDate(selected);
            }}
          />
        )}

        
        {wallets.length > 0 && (
          <View
            style={{
              backgroundColor: "#1a1a1a",
              borderWidth: 1,
              borderColor: "#2a2a2a",
              borderRadius: 14,
              padding: 14,
              marginBottom: 10,
              shadowColor: "#000",
              shadowOffset: { width: 0, height: 1 },
              shadowOpacity: 0.05,
              shadowRadius: 8,
              elevation: 2,
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                marginBottom: 10,
              }}
            >
              <MaterialCommunityIcons
                name="credit-card-outline"
                size={18}
                color="#f5f0e8"
              />
              <Text
                style={{
                  color: "#888",
                  fontSize: 10,
                  fontWeight: "600",
                  letterSpacing: 1,
                }}
              >
                CHỌN VÍ
              </Text>
            </View>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 8 }}>
              {wallets.map((w) => (
                <TouchableOpacity
                  key={w.id}
                  onPress={() => setWalletId(w.id)}
                  style={{
                    paddingHorizontal: 14,
                    paddingVertical: 8,
                    borderRadius: 99,
                    backgroundColor: walletId === w.id ? "#ff5c35" : "#232323",
                  }}
                  activeOpacity={0.75}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "600",
                      color: walletId === w.id ? "#fff" : "#888",
                    }}
                  >
                    {w.walletName}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        )}

        
        <Text
          style={{
            color: "#888",
            fontSize: 10,
            fontWeight: "700",
            letterSpacing: 1.5,
            marginBottom: 10,
            marginTop: 6,
          }}
        >
          DANH MỤC
        </Text>

        <TouchableOpacity
          style={{
            backgroundColor: "#1a1a1a",
            borderWidth: 1,
            borderColor: "#2a2a2a",
            borderRadius: 14,
            paddingHorizontal: 14,
            paddingVertical: 12,
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
            marginBottom: catOpen ? 8 : 22,
          }}
          activeOpacity={0.75}
          onPress={() => {
            const next = !catOpen;
            setCatOpen(next);
            if (next && catRows.length === 0) {
              fetchCategoryRows({ page: 1, append: false, query: catQuery });
            }
          }}
        >
          <View
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 8,
              flex: 1,
            }}
          >
            <MaterialCommunityIcons
              name={catObj ? catIcon(catObj.categoryName) : "shape"}
              size={16}
              color="#f5f0e8"
            />
            <Text
              numberOfLines={1}
              style={{
                color: catObj ? "#f5f0e8" : "#666",
                fontSize: 13,
                flex: 1,
              }}
            >
              {catObj?._displayName || catObj?.categoryName || "Chọn danh mục"}
            </Text>
          </View>
          <MaterialCommunityIcons
            name={catOpen ? "chevron-up" : "chevron-down"}
            size={18}
            color="#888"
          />
        </TouchableOpacity>

        {catOpen && (
          <View
            style={{
              backgroundColor: "#1a1a1a",
              borderWidth: 1,
              borderColor: "#2a2a2a",
              borderRadius: 14,
              marginBottom: 22,
              overflow: "hidden",
            }}
          >
            <View
              style={{
                flexDirection: "row",
                alignItems: "center",
                gap: 8,
                paddingHorizontal: 12,
                paddingVertical: 10,
                borderBottomWidth: 1,
                borderBottomColor: "#2a2a2a",
              }}
            >
              <MaterialCommunityIcons name="magnify" size={16} color="#888" />
              <TextInput
                value={catQuery}
                onChangeText={setCatQuery}
                placeholder="Tìm danh mục..."
                placeholderTextColor="#666"
                style={{ flex: 1, color: "#f5f0e8", fontSize: 13 }}
              />
              {catLoading && <ActivityIndicator color="#ff5c35" size="small" />}
            </View>

            <ScrollView
              style={{ maxHeight: 230 }}
              nestedScrollEnabled
              keyboardShouldPersistTaps="handled"
              onScroll={handleCategoryScroll}
              scrollEventThrottle={16}
            >
              {catRows.length === 0 && !catLoading ? (
                <Text
                  style={{
                    color: "#666",
                    textAlign: "center",
                    paddingVertical: 14,
                  }}
                >
                  Không có danh mục phù hợp
                </Text>
              ) : (
                catRows.map((item) => {
                  const active = catObj?.id === item.id;
                  return (
                    <TouchableOpacity
                      key={item._rowKey || `${item.id}`}
                      onPress={() => {
                        setCatObj(item);
                        setCatOpen(false);
                      }}
                      activeOpacity={0.75}
                      style={{
                        flexDirection: "row",
                        alignItems: "center",
                        gap: 8,
                        paddingVertical: 11,
                        paddingHorizontal: item._level === 1 ? 24 : 12,
                        backgroundColor: active
                          ? "rgba(255,92,53,0.16)"
                          : "transparent",
                      }}
                    >
                      <MaterialCommunityIcons
                        name={catIcon(item.categoryName)}
                        size={15}
                        color={active ? "#ff5c35" : "#888"}
                      />
                      <Text
                        style={{
                          color: active ? "#ff5c35" : "#f5f0e8",
                          fontSize: 13,
                          fontWeight: item._level === 0 ? "600" : "500",
                        }}
                      >
                        {item._level === 1
                          ? `↳ ${item.categoryName}`
                          : item.categoryName}
                      </Text>
                    </TouchableOpacity>
                  );
                })
              )}

              {catLoading && catRows.length > 0 ? (
                <View style={{ paddingVertical: 10 }}>
                  <ActivityIndicator color="#ff5c35" size="small" />
                </View>
              ) : null}
            </ScrollView>
          </View>
        )}

        
        <TouchableOpacity
          style={{
            backgroundColor: saving ? "#888" : "#0d0d0d",
            borderRadius: 16,
            paddingVertical: 17,
            alignItems: "center",
          }}
          onPress={save}
          activeOpacity={0.85}
          disabled={saving}
        >
          <Text
            style={{
              color: "#f5f0e8",
              fontSize: 15,
              fontWeight: "700",
              letterSpacing: 0.5,
            }}
          >
            {saving ? "Đang lưu..." : "Lưu giao dịch →"}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}
