import React, {
  useState,
  useMemo,
  useCallback,
  useEffect,
  useRef,
} from "react";
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  TextInput,
  Alert,
  Platform,
  ActivityIndicator,
} from "react-native";
import { StatusBar as ExpoStatusBar } from "expo-status-bar";
import { MaterialCommunityIcons } from "@expo/vector-icons";
import { C, TOP, fmt, dateLabel, formatDateTime } from "../theme";
import { useApp } from "../context/AppContext";
import { BottomNav } from "../components";
import { useDebounce } from "../utils/useDebounce";

export default function TransactionsScreen({ nav }) {
  const { transactions, deleteTransaction, fetchTransactions } = useApp();
  const [q, setQ] = useState("");
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const fetchTransactionsRef = useRef(fetchTransactions);
  const qDebounced = useDebounce(q, 300);

  useEffect(() => {
    fetchTransactionsRef.current = fetchTransactions;
  }, [fetchTransactions]);

  const loadPage = useCallback(
    async (nextPage, append) => {
      if (append && (loadingMore || refreshing || !hasMore)) return;

      if (append) setLoadingMore(true);
      else setRefreshing(true);

      const res = await fetchTransactionsRef.current({
        page: nextPage,
        size: 10,
        append,
      });

      if (res?.ok) {
        setPage(nextPage);
        const totalPages = Number(res?.totalPages || 1);
        setHasMore(nextPage < totalPages);
      } else if (!append) {
        setHasMore(false);
      }

      if (append) setLoadingMore(false);
      else setRefreshing(false);
    },
    [hasMore, loadingMore, refreshing],
  );

  useEffect(() => {
    loadPage(1, false);
  }, []);

  const qLower = qDebounced.trim().toLowerCase();

  const rows = useMemo(() => {
    const filtered = qLower
      ? transactions.filter(
          (t) =>
            t.name.toLowerCase().includes(qLower) ||
            t.cat.toLowerCase().includes(qLower),
        )
      : transactions;

    const map = {};
    filtered.forEach((t) => {
      if (!map[t.date]) map[t.date] = [];
      map[t.date].push(t);
    });

    return Object.entries(map)
      .sort(([a], [b]) => b.localeCompare(a))
      .flatMap(([date, items]) => [
        { type: "header", id: `h-${date}`, date },
        ...items
          .sort((a, b) => {
            const ta = Date.parse(`${a.date}T${a.time || "00:00"}:00`) || 0;
            const tb = Date.parse(`${b.date}T${b.time || "00:00"}:00`) || 0;
            return tb - ta;
          })
          .map((tx) => ({ type: "item", id: `i-${tx.id}`, tx })),
      ]);
  }, [qLower, transactions]);

  const handleDelete = (tx) => {
    Alert.alert("Xoá giao dịch", `Bạn có chắc muốn xoá "${tx.name}"?`, [
      { text: "Huỷ", style: "cancel" },
      {
        text: "Xoá",
        style: "destructive",
        onPress: async () => {
          const res = await deleteTransaction(tx.id);
          if (res?.ok === false) {
            Alert.alert("Lỗi", res.msg || "Không thể xoá giao dịch");
          }
        },
      },
    ]);
  };

  const renderRow = useCallback(
    ({ item }) => {
      if (item.type === "header") {
        return (
          <Text
            style={{
              color: "#888",
              fontSize: 10,
              fontWeight: "600",
              letterSpacing: 1,
              marginBottom: 8,
              marginTop: 10,
            }}
          >
            {dateLabel(item.date).toUpperCase()}
          </Text>
        );
      }

      const tx = item.tx;
      return (
        <TouchableOpacity
          style={{
            flexDirection: "row",
            alignItems: "center",
            gap: 11,
            backgroundColor: "#1a1a1a",
            borderWidth: 1,
            borderColor: "#2a2a2a",
            borderRadius: 14,
            padding: 12,
            marginBottom: 8,
            shadowColor: "#000",
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.04,
            shadowRadius: 6,
            elevation: 1,
          }}
          activeOpacity={0.75}
          onLongPress={() => handleDelete(tx)}
          onPress={() =>
            Alert.alert(
              tx.name,
              `Danh mục: ${tx.cat}\nSố tiền: ${tx.amt > 0 ? "+" : "−"}${fmt(tx.amt)}\nThời gian: ${formatDateTime(tx.date, tx.time)}\n\nGiữ để xoá giao dịch`,
            )
          }
        >
          <View
            style={{
              width: 40,
              height: 40,
              borderRadius: 13,
              backgroundColor: "#232323",
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            <MaterialCommunityIcons
              name={tx.icon || "shape"}
              size={18}
              color="#f5f0e8"
            />
          </View>
          <View style={{ flex: 1, minWidth: 0 }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "600",
                color: "#f5f0e8",
              }}
              numberOfLines={1}
            >
              {tx.name}
            </Text>
            <Text style={{ color: "#888", fontSize: 10, marginTop: 1 }}>
              {tx.cat}
            </Text>
          </View>
          <View style={{ alignItems: "flex-end" }}>
            <Text
              style={{
                fontSize: 13,
                fontWeight: "700",
                color: tx.amt < 0 ? "#ff5c35" : "#10b981",
              }}
            >
              {tx.amt > 0 ? "+" : "−"}
              {fmt(tx.amt)}
            </Text>
            <Text style={{ color: "#666", fontSize: 10, marginTop: 1 }}>
              {formatDateTime(tx.date, tx.time)}
            </Text>
          </View>
        </TouchableOpacity>
      );
    },
    [handleDelete],
  );

  const handleLoadMore = useCallback(() => {
    if (!loadingMore && hasMore && !refreshing) {
      loadPage(page + 1, true);
    }
  }, [hasMore, loadingMore, page, refreshing, loadPage]);

  const handleRefresh = useCallback(() => {
    if (!refreshing) {
      loadPage(1, false);
    }
  }, [refreshing, loadPage]);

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
        <Text style={{ fontSize: 24, fontWeight: "800", color: "#f5f0e8" }}>
          Giao dịch
        </Text>
        <TouchableOpacity
          style={{
            width: 36,
            height: 36,
            borderRadius: 11,
            backgroundColor: "#1a1a1a",
            justifyContent: "center",
            alignItems: "center",
          }}
          onPress={() => nav("add")}
          activeOpacity={0.8}
        >
          <Text style={{ color: "#fff", fontSize: 20, lineHeight: 24 }}>+</Text>
        </TouchableOpacity>
      </View>

      
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          gap: 10,
          backgroundColor: "#1a1a1a",
          borderWidth: 1,
          borderColor: "#2a2a2a",
          borderRadius: 13,
          paddingHorizontal: 14,
          paddingVertical: 11,
          marginHorizontal: 20,
          marginBottom: 14,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 1 },
          shadowOpacity: 0.06,
          shadowRadius: 6,
          elevation: 2,
        }}
      >
        <MaterialCommunityIcons name="magnify" size={16} color="#8a8070" />
        <TextInput
          style={{ flex: 1, fontSize: 13, color: "#f5f0e8" }}
          placeholder="Tìm kiếm giao dịch..."
          placeholderTextColor="#666"
          value={q}
          onChangeText={setQ}
        />
        {q.length > 0 && (
          <TouchableOpacity onPress={() => setQ("")}>
            <Text style={{ color: "#8a8070" }}>✕</Text>
          </TouchableOpacity>
        )}
      </View>

      
      <View
        style={{
          paddingHorizontal: 20,
          marginBottom: 12,
          flexDirection: "row",
          gap: 8,
        }}
      >
        <View
          style={{
            backgroundColor: "#0d0d0d",
            borderRadius: 99,
            paddingHorizontal: 12,
            paddingVertical: 4,
          }}
        >
          <Text
            style={{
              color: "#f5f0e8",
              fontSize: 9,
              fontWeight: "700",
              letterSpacing: 1.5,
            }}
          >
            {transactions.length} GIAO DỊCH
          </Text>
        </View>
      </View>

      
      <FlatList
        data={rows}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100 }}
        onEndReachedThreshold={0.35}
        onEndReached={handleLoadMore}
        refreshing={refreshing}
        onRefresh={handleRefresh}
        initialNumToRender={16}
        maxToRenderPerBatch={24}
        windowSize={11}
        updateCellsBatchingPeriod={16}
        removeClippedSubviews={Platform.OS === "android"}
        ListFooterComponent={
          loadingMore ? (
            <View style={{ paddingVertical: 14 }}>
              <ActivityIndicator color="#ff5c35" size="small" />
            </View>
          ) : null
        }
        ListEmptyComponent={
          <View style={{ alignItems: "center", paddingTop: 60 }}>
            <MaterialCommunityIcons
              name="magnify"
              size={36}
              color="#555"
              style={{ marginBottom: 12 }}
            />
            <Text style={{ color: "#8a8070", fontSize: 13 }}>
              Không tìm thấy giao dịch
            </Text>
          </View>
        }
        renderItem={renderRow}
      />

      
      <TouchableOpacity
        style={{
          position: "absolute",
          bottom: Platform.OS === "android" ? 112 : 90,
          alignSelf: "center",
          width: 54,
          height: 54,
          borderRadius: 27,
          backgroundColor: "#ff5c35",
          justifyContent: "center",
          alignItems: "center",
          shadowColor: "#ff5c35",
          shadowOffset: { width: 0, height: 8 },
          shadowOpacity: 0.4,
          shadowRadius: 16,
          elevation: 10,
        }}
        onPress={() => nav("add")}
        activeOpacity={0.85}
      >
        <Text style={{ color: "#fff", fontSize: 28, lineHeight: 32 }}>+</Text>
      </TouchableOpacity>

      <BottomNav active="transactions" onPress={nav} />
    </View>
  );
}
