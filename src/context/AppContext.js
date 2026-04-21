import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  useRef,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import {
  authApi,
  transactionApi,
  budgetApi,
  walletApi,
  categoryApi,
  dashboardApi,
  userApi,
  paymentApi,
  saveTokens,
  clearTokens,
  loadTokensFromStorage,
} from "../services/api";
import {
  subscribeNetworkLoading,
  isNetworkLoading,
} from "../services/core/httpClient";
import {
  readCache,
  writeCache,
  removeCacheMany,
} from "../services/core/cacheStore";
import { KeyboardAvoidingView } from "react-native-web";

const USER_KEY = "@tlmoney_user";
const CACHE_TXS_KEY = "@tlmoney_cache_txs";
const CACHE_BUDGETS_KEY = "@tlmoney_cache_budgets";
const CACHE_WALLETS_KEY = "@tlmoney_cache_wallets";
const CACHE_CATS_KEY = "@tlmoney_cache_cats";
const CACHE_DASHBOARD_KEY = "@tlmoney_cache_dashboard";

const CACHE_TTL = {
  txs: 90 * 1000,
  budgets: 3 * 60 * 1000,
  wallets: 10 * 60 * 1000,
  cats: 10 * 60 * 1000,
  dashboard: 2 * 60 * 1000,
};

const PAGE_SIZE = {
  txs: 10,
  budgets: 10,
  wallets: 10,
  cats: 10,
};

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
function budgetColor(status = "") {
  if (status === "DANGER") return "#ef4444";
  if (status === "WARNING") return "#f59e0b";
  return "#10b981";
}

function toEpochMs(tx) {
  if (!tx?.date) return 0;
  const iso = `${tx.date}T${tx.time || "00:00"}:00`;
  const t = Date.parse(iso);
  return Number.isFinite(t) ? t : 0;
}

function sortTransactionsDesc(list = []) {
  return [...list].sort((a, b) => toEpochMs(b) - toEpochMs(a));
}

function updateDashboardOverview(
  currentSummary,
  deltaIncome = 0,
  deltaExpense = 0,
) {
  if (!currentSummary) return currentSummary;

  const currentOverview = currentSummary.dashboardOverview || {};
  const nextIncome = Math.max(
    0,
    Number(currentOverview.totalIncome || 0) + deltaIncome,
  );
  const nextExpense = Math.max(
    0,
    Number(currentOverview.totalExpense || 0) + deltaExpense,
  );

  return {
    ...currentSummary,
    dashboardOverview: {
      ...currentOverview,
      totalIncome: nextIncome,
      totalExpense: nextExpense,
      balance: nextIncome - nextExpense,
    },
  };
}

const AppContext = createContext(null);

function normalizeUserInfo(u, fallbackName = "") {
  const normalizedName = u?.fullName || u?.username || fallbackName;
  return {
    id: u?.id,
    name: normalizedName,
    fullName: normalizedName,
    email: u?.email || fallbackName,
    username: u?.username,
    gender: u?.gender?.value || u?.gender || "OTHER",
    address: u?.address || "",
    plan: u?.userPlan?.value || "FREEMIUM",
  };
}

async function hasFreshCache(key, ttlMs) {
  const value = await readCache(key, ttlMs);
  if (Array.isArray(value)) return value.length > 0;
  return value !== null;
}

function getDashboardCacheKey(period = "LAST_1_MONTH") {
  return `${CACHE_DASHBOARD_KEY}:${period}`;
}

export function AppProvider({ children }) {
  const [user, setUser] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [budgets, setBudgets] = useState([]);
  const [wallets, setWallets] = useState([]);
  const [categories, setCategories] = useState([]);
  const [stats, setStats] = useState({ thu: 0, chi: 0, balance: 0 });
  const [dashboardSummary, setDashboardSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [apiLoading, setApiLoading] = useState(isNetworkLoading());
  const [loadingHint, setLoadingHint] = useState("");
  const [loadingProgress, setLoadingProgress] = useState(0);
  const dashboardLoadedRef = useRef({});
  const dashboardFetchInFlightRef = useRef({});

  const markLoadingHint = useCallback((message) => {
    setLoadingHint(message || "");
  }, []);

  const runTasksWithProgress = useCallback(
    async (tasks = [], base = 10, span = 80) => {
      const total = tasks.length;
      if (total === 0) {
        setLoadingProgress(Math.min(100, base + span));
        return;
      }

      let completed = 0;
      setLoadingProgress(base);
      await Promise.all(
        tasks.map(async (task) => {
          await task();
          completed += 1;
          const next = base + Math.round((completed / total) * span);
          setLoadingProgress(Math.min(99, next));
        }),
      );
    },
    [],
  );

  useEffect(() => {
    const unsubscribe = subscribeNetworkLoading(setApiLoading);
    return unsubscribe;
  }, []);

  const hydrateCaches = useCallback(async () => {
    const [txsRaw, budgetsRaw, walletsRaw, catsRaw, dashboardRaw] =
      await Promise.all([
        readCache(CACHE_TXS_KEY, CACHE_TTL.txs),
        readCache(CACHE_BUDGETS_KEY, CACHE_TTL.budgets),
        readCache(CACHE_WALLETS_KEY, CACHE_TTL.wallets),
        readCache(CACHE_CATS_KEY, CACHE_TTL.cats),
        readCache(getDashboardCacheKey("LAST_1_MONTH"), CACHE_TTL.dashboard),
      ]);

    if (Array.isArray(txsRaw)) {
      setTransactions(txsRaw);
      calcStats(txsRaw);
    }
    if (Array.isArray(budgetsRaw)) setBudgets(budgetsRaw);
    if (Array.isArray(walletsRaw)) setWallets(walletsRaw);
    if (Array.isArray(catsRaw)) setCategories(catsRaw);
    if (dashboardRaw) setDashboardSummary(dashboardRaw);
  }, []);

  const calcStats = (txList) => {
    const thu = txList.filter((t) => t.amt > 0).reduce((s, t) => s + t.amt, 0);
    const chi = txList
      .filter((t) => t.amt < 0)
      .reduce((s, t) => s + Math.abs(t.amt), 0);
    setStats({ thu, chi, balance: thu - chi });
  };

  useEffect(() => {
    (async () => {
      try {
        setLoadingProgress(5);
        markLoadingHint("Khởi tạo phiên đăng nhập...");
        await loadTokensFromStorage();
        const userRaw = await AsyncStorage.getItem(USER_KEY);
        if (userRaw) {
          setLoadingProgress(12);
          const cachedUser = JSON.parse(userRaw);
          setUser(cachedUser);
          markLoadingHint("Đọc cache cục bộ...");
          await hydrateCaches();
          setLoadingProgress(20);
          setLoading(false);
          try {
            markLoadingHint("Đồng bộ hồ sơ người dùng...");
            const me = await authApi.me();
            const syncedUser = normalizeUserInfo(
              me,
              cachedUser?.username || cachedUser?.email || "",
            );
            setUser(syncedUser);
            await AsyncStorage.setItem(USER_KEY, JSON.stringify(syncedUser));
            setLoadingProgress(30);
          } catch {}
          const [txsFresh, budgetsFresh, walletsFresh, catsFresh] =
            await Promise.all([
              hasFreshCache(CACHE_TXS_KEY, CACHE_TTL.txs),
              hasFreshCache(CACHE_BUDGETS_KEY, CACHE_TTL.budgets),
              hasFreshCache(CACHE_WALLETS_KEY, CACHE_TTL.wallets),
              hasFreshCache(CACHE_CATS_KEY, CACHE_TTL.cats),
            ]);
          const startupTasks = [];
          if (!catsFresh) {
            startupTasks.push(() => _fetchCats({ page: 1, size: 5 }));
          }
          if (!txsFresh) {
            startupTasks.push(() =>
              _fetchTxs({ page: 1, size: 5, append: false }),
            );
          }

          if (startupTasks.length > 0) {
            markLoadingHint("Đang tải dữ liệu ban đầu...");
            await runTasksWithProgress(startupTasks, 30, 50).catch(() => {});
          }
          setLoadingProgress(95);
          Promise.allSettled([
            _fetchDashboardSummary().catch(() => {}),
            !walletsFresh
              ? _fetchWallets({ page: 1, size: PAGE_SIZE.wallets }).catch(
                  () => {},
                )
              : Promise.resolve(),
            !budgetsFresh
              ? _fetchBudgets({ page: 1, size: PAGE_SIZE.budgets }).catch(
                  () => {},
                )
              : Promise.resolve(),
          ]).finally(() => setLoadingProgress(100));
        } else {
          setLoadingProgress(100);
        }
      } catch {}
      markLoadingHint("");
      setLoading(false);
    })();
  }, [runTasksWithProgress]);

  const _fetchTxs = async (
    request = { page: 1, size: PAGE_SIZE.txs, append: false },
  ) => {
    try {
      const page = Math.max(1, Number(request?.page || 1));
      const size = Math.max(1, Number(request?.size || PAGE_SIZE.txs));
      const append = Boolean(request?.append);
      markLoadingHint(`Đang tải giao dịch (trang ${page})...`);
      const res = await transactionApi.list({ page, size });
      const incoming = (res?.content || []).map((tx) => ({
        id: tx.id,
        name: tx.note || tx.categoryName || "Giao dịch",
        cat: tx.categoryName || "Khác",
        categoryId: tx.categoryId,
        walletId: tx.walletId,
        icon: catIcon(tx.categoryName),
        bg: catBg(tx.categoryType?.value),
        amt:
          tx.categoryType?.value === "EXPENSE"
            ? -Math.abs(tx.amount)
            : Math.abs(tx.amount),
        date: tx.transactionDate?.split("T")[0] || "",
        time: tx.transactionDate?.split("T")[1]?.slice(0, 5) || "00:00",
      }));

      const list = append
        ? [...transactions, ...incoming].filter(
            (tx, idx, arr) => arr.findIndex((x) => x.id === tx.id) === idx,
          )
        : incoming;

      const sortedList = sortTransactionsDesc(list);

      setTransactions(sortedList);
      calcStats(sortedList);
      if (page === 1) {
        await writeCache(CACHE_TXS_KEY, sortedList);
      }

      return {
        ok: true,
        page,
        size,
        totalPages: Number(res?.totalPages || 1),
        totalElements: Number(res?.totalElements || sortedList.length),
        received: incoming.length,
      };
    } catch {
      const fallback = await readCache(CACHE_TXS_KEY, CACHE_TTL.txs);
      if (Array.isArray(fallback) && fallback.length > 0) {
        const sortedFallback = sortTransactionsDesc(fallback);
        setTransactions(sortedFallback);
        calcStats(sortedFallback);
        return {
          ok: true,
          page: 1,
          size: sortedFallback.length,
          totalPages: 1,
          totalElements: sortedFallback.length,
          received: sortedFallback.length,
        };
      }
      return {
        ok: false,
        page: 1,
        size: 0,
        totalPages: 0,
        totalElements: 0,
        received: 0,
      };
    }
  };

  const _fetchBudgets = async (
    request = { page: 1, size: PAGE_SIZE.budgets },
  ) => {
    try {
      const page = Math.max(1, Number(request?.page || 1));
      const size = Math.max(1, Number(request?.size || PAGE_SIZE.budgets));
      markLoadingHint(`Đang tải ngân sách (trang ${page})...`);
      const res = await budgetApi.list({ page, size });
      const list = (res?.content || []).map((b) => ({
        id: b.id,
        name: b.categoryName || b.name,
        icon: catIcon(b.categoryName),
        ibg: "#fff3ee",
        color: budgetColor(b.status?.value),
        spent: b.actualAmount || 0,
        total: b.targetAmount || 0,
        n: 0,
        warn: (b.percentage || 0) >= 0.8,
        categoryId: b.categoryId,
        period: b.period?.value,
        startDate: b.startDate,
        endDate: b.endDate,
        percentage: b.percentage || 0,
        status: b.status?.value,
      }));
      setBudgets(list);
      await writeCache(CACHE_BUDGETS_KEY, list);
    } catch {
      const fallback = await readCache(CACHE_BUDGETS_KEY, CACHE_TTL.budgets);
      if (Array.isArray(fallback) && fallback.length > 0) {
        setBudgets(fallback);
      }
    }
  };

  const _fetchWallets = async (
    request = { page: 1, size: PAGE_SIZE.wallets },
  ) => {
    try {
      const page = Math.max(1, Number(request?.page || 1));
      const size = Math.max(1, Number(request?.size || PAGE_SIZE.wallets));
      markLoadingHint(`Đang tải ví (trang ${page})...`);
      const r = await walletApi.list({ page, size });
      const list = r?.content || r || [];
      setWallets(list);
      await writeCache(CACHE_WALLETS_KEY, list);
    } catch {
      const fallback = await readCache(CACHE_WALLETS_KEY, CACHE_TTL.wallets);
      if (Array.isArray(fallback) && fallback.length > 0) {
        setWallets(fallback);
      }
    }
  };

  const _fetchCats = async (request = { page: 1, size: PAGE_SIZE.cats }) => {
    try {
      const page = Math.max(1, Number(request?.page || 1));
      const size = Math.max(1, Number(request?.size || PAGE_SIZE.cats));
      markLoadingHint(`Đang tải danh mục (trang ${page})...`);
      const r = await categoryApi.list({ page, size });
      const list = r?.content || r || [];
      setCategories(list);
      await writeCache(CACHE_CATS_KEY, list);
    } catch {
      const fallback = await readCache(CACHE_CATS_KEY, CACHE_TTL.cats);
      if (Array.isArray(fallback) && fallback.length > 0) {
        setCategories(fallback);
      }
    }
  };

  const _fetchDashboardSummary = async (
    force = false,
    period = "LAST_1_MONTH",
  ) => {
    const periodKey = String(period || "LAST_1_MONTH");
    const cacheKey = getDashboardCacheKey(periodKey);

    if (!force) {
      const cached = await readCache(cacheKey, CACHE_TTL.dashboard);
      if (cached) {
        setDashboardSummary(cached);
        dashboardLoadedRef.current[periodKey] = true;
        return cached;
      }
      if (dashboardLoadedRef.current[periodKey]) {
        return null;
      }
    }

    if (dashboardFetchInFlightRef.current[periodKey]) {
      return dashboardFetchInFlightRef.current[periodKey];
    }

    const request = (async () => {
      try {
        markLoadingHint("Đang tải tổng quan dashboard...");
        const r = await dashboardApi.summary(periodKey);
        const nextSummary = r || null;
        setDashboardSummary(nextSummary);
        await writeCache(cacheKey, nextSummary);
        dashboardLoadedRef.current[periodKey] = true;
        return nextSummary;
      } catch {
        const fallback = await readCache(cacheKey, CACHE_TTL.dashboard);
        if (fallback) {
          setDashboardSummary(fallback);
          dashboardLoadedRef.current[periodKey] = true;
          return fallback;
        }
        return null;
      } finally {
        delete dashboardFetchInFlightRef.current[periodKey];
        markLoadingHint("");
      }
    })();

    dashboardFetchInFlightRef.current[periodKey] = request;
    return request;
  };

  const fetchTransactions = useCallback(_fetchTxs, [transactions]);
  const fetchBudgets = useCallback(_fetchBudgets, []);
  const fetchWallets = useCallback(_fetchWallets, []);
  const fetchCategories = useCallback(_fetchCats, []);
  const fetchDashboardSummary = useCallback(_fetchDashboardSummary, []);
  const login = useCallback(
    async (usernameOrEmail, password) => {
      try {
        markLoadingHint("Đăng nhập...");
        setLoadingProgress(8);
        const res = await authApi.login({
          username: usernameOrEmail,
          password,
        });
        const { accessToken, refreshToken } = res || {};
        if (!accessToken) throw new Error("Không nhận được token");
        await saveTokens(accessToken, refreshToken);
        markLoadingHint("Đang lấy hồ sơ người dùng...");
        setLoadingProgress(22);
        const u = await authApi.me();
        const userInfo = normalizeUserInfo(u, usernameOrEmail);
        setUser(userInfo);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(userInfo));
        setLoadingProgress(100);
        markLoadingHint("");
        Promise.allSettled([
          _fetchCats({ page: 1, size: 5 }).catch(() => {}),
          _fetchTxs({ page: 1, size: 5, append: false }).catch(() => {}),
          _fetchDashboardSummary().catch(() => {}),
          _fetchWallets({ page: 1, size: PAGE_SIZE.wallets }).catch(() => {}),
          _fetchBudgets({ page: 1, size: PAGE_SIZE.budgets }).catch(() => {}),
        ]);

        return { ok: true };
      } catch (e) {
        setLoadingProgress(0);
        markLoadingHint("");
        return { ok: false, msg: e.message || "Đăng nhập thất bại" };
      }
    },
    [
      markLoadingHint,
      _fetchCats,
      _fetchTxs,
      _fetchDashboardSummary,
      _fetchWallets,
      _fetchBudgets,
    ],
  );
  const register = useCallback(async (name, email, password) => {
    try {
      const base = email.split("@")[0].replace(/[^a-zA-Z0-9]/g, "");
      const username = (base.length >= 6 ? base : base + "123456").slice(0, 20);
      await authApi.register({
        username,
        password,
        fullName: name,
        email,
        gender: "OTHER",
      });
      return { ok: true };
    } catch (e) {
      return { ok: false, msg: e.message || "Đăng ký thất bại" };
    }
  }, []);
  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } catch {}
    await clearTokens();
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null);
    setTransactions([]);
    setBudgets([]);
    setWallets([]);
    setCategories([]);
    setDashboardSummary(null);
    setStats({ thu: 0, chi: 0, balance: 0 });
    setLoadingProgress(0);
    dashboardLoadedRef.current = {};
    dashboardFetchInFlightRef.current = {};
    await removeCacheMany([
      CACHE_TXS_KEY,
      CACHE_BUDGETS_KEY,
      CACHE_WALLETS_KEY,
      CACHE_CATS_KEY,
      getDashboardCacheKey("LAST_1_MONTH"),
      getDashboardCacheKey("LAST_7_DAYS"),
      getDashboardCacheKey("LAST_3_MONTHS"),
      getDashboardCacheKey("LAST_1_YEAR"),
      getDashboardCacheKey("ALL_TIME"),
    ]);
  }, []);
  const addTransaction = useCallback(
    async ({
      name,
      cat,
      icon,
      bg,
      amt,
      date,
      time,
      categoryId: inputCategoryId,
      walletId: inputWalletId,
    }) => {
      const catObj = categories.find(
        (c) => c.categoryName?.toLowerCase() === cat?.toLowerCase(),
      );
      const categoryId = inputCategoryId || catObj?.id;
      const walletId = inputWalletId || wallets[0]?.id;

      if (!categoryId || !walletId) {
        return { ok: false, msg: "Vui lòng chọn ví và danh mục" };
      }

      try {
        const created = await transactionApi.create({
          categoryId,
          walletId,
          amount: Math.abs(amt),
          transactionDate: `${date}T${time || "00:00"}:00`,
          note: name,
        });
        const optimisticTx = {
          id: created?.id || `local-${Date.now()}`,
          name: name || cat,
          cat: created?.categoryName || cat,
          categoryId,
          walletId,
          icon: icon || catIcon(cat),
          bg: bg || catBg(amt < 0 ? "EXPENSE" : "INCOME"),
          amt,
          date,
          time: time || "00:00",
        };
        console.log(created);

        const merged = sortTransactionsDesc([
          optimisticTx,
          ...transactions.filter((t) => t.id !== optimisticTx.id),
        ]);
        setTransactions(merged);
        calcStats(merged);
        setDashboardSummary((current) =>
          updateDashboardOverview(
            current,
            amt > 0 ? Math.abs(amt) : 0,
            amt < 0 ? Math.abs(amt) : 0,
          ),
        );
        await writeCache(CACHE_TXS_KEY, merged);
        _fetchDashboardSummary(true).catch(() => {});
        _fetchBudgets({ page: 1, size: PAGE_SIZE.budgets }).catch(() => {});
        return { ok: true };
      } catch (e) {
        console.log("khong the luu giao dich: ");

        return { ok: false, msg: e.message || "Không thể lưu giao dịch" };
      }
    },
    [categories, wallets, transactions],
  );
  const deleteTransaction = useCallback(
    async (id) => {
      try {
        const tx = transactions.find((t) => t.id === id);
        const walletId = tx?.walletId || wallets[0]?.id || "";
        if (!walletId) throw new Error("Thiếu ví để xoá giao dịch");
        await transactionApi.disable(id, walletId);
        if (tx) {
          setDashboardSummary((current) =>
            updateDashboardOverview(
              current,
              tx.amt > 0 ? -Math.abs(tx.amt) : 0,
              tx.amt < 0 ? -Math.abs(tx.amt) : 0,
            ),
          );
        }
        await Promise.allSettled([
          _fetchTxs(),
          _fetchBudgets({ page: 1, size: PAGE_SIZE.budgets }),
        ]);
        return { ok: true };
      } catch (e) {
        return { ok: false, msg: e.message || "Không thể xoá giao dịch" };
      }
    },
    [transactions, wallets],
  );
  const createBudget = useCallback(
    async ({ categoryId, name, targetAmount, period, startDate }) => {
      try {
        await budgetApi.create({
          categoryId,
          name,
          targetAmount,
          limitAmount: targetAmount,
          period,
          startDate,
        });
        await _fetchBudgets();
        return { ok: true };
      } catch (e) {
        return { ok: false, msg: e.message || "Không thể tạo ngân sách" };
      }
    },
    [],
  );

  const updateProfile = useCallback(
    async ({ userId, fullName, address, gender }) => {
      try {
        const email = user?.email?.trim();
        if (!email) {
          throw new Error("Thiếu email người dùng");
        }
        const payload = {
          fullName: fullName?.trim(),
          email,
          gender,
        };
        let updated = null;
        try {
          updated = await userApi.updateMe(payload);
        } catch {
          updated = await userApi.update(userId, payload);
        }
        let synced = updated;
        try {
          synced = await authApi.me();
        } catch {}

        const nextUser = {
          ...user,
          ...normalizeUserInfo(synced || updated || {}, fullName?.trim() || ""),
          address: address?.trim() || user?.address || "",
          gender: gender || user?.gender || "OTHER",
        };
        setUser(nextUser);
        await AsyncStorage.setItem(USER_KEY, JSON.stringify(nextUser));
        return { ok: true };
      } catch (e) {
        return { ok: false, msg: e.message || "Không thể cập nhật thông tin" };
      }
    },
    [user],
  );

  const exportBasicReport = useCallback(async (period = "LAST_1_MONTH") => {
    try {
      await dashboardApi.exportBasic(period);
      return { ok: true };
    } catch (e) {
      return { ok: false, msg: e.message || "Không thể xuất báo cáo" };
    }
  }, []);

  const exportAdvancedReport = useCallback(
    async (period = "LAST_1_MONTH") => {
      try {
        if (user?.plan !== "PREMIUM") {
          return {
            ok: false,
            msg: "Tính năng này chỉ dành cho tài khoản Premium",
          };
        }
        await dashboardApi.exportAdvanced(period);
        return { ok: true };
      } catch (e) {
        return {
          ok: false,
          msg: e.message || "Không thể xuất báo cáo nâng cao",
        };
      }
    },
    [user],
  );

  const activatePremiumTrial = useCallback(async () => {
    try {
      if (!user) {
        return { ok: false, msg: "Bạn chưa đăng nhập" };
      }
      if (user.plan === "PREMIUM") {
        return { ok: true, msg: "Tài khoản đã là Premium" };
      }
      const result = await paymentApi.createPremiumUpgrade();
      const checkoutUrl =
        result?.data?.checkoutUrl ||
        result?.checkoutUrl ||
        result?.paymentUrl ||
        null;

      return {
        ok: true,
        url: checkoutUrl,
        msg: checkoutUrl
          ? "Đã tạo link thanh toán Premium"
          : "Đã gửi yêu cầu nâng cấp Premium",
      };
    } catch (e) {
      return {
        ok: false,
        msg: e.message || "Không thể tạo thanh toán Premium",
      };
    }
  }, [user]);
  const saveBudgets = useCallback(async (list) => {
    setBudgets(list);
  }, []);

  return (
    <AppContext.Provider
      value={{
        loading,
        apiLoading,
        loadingHint,
        loadingProgress,
        user,
        login,
        register,
        logout,
        transactions,
        addTransaction,
        deleteTransaction,
        budgets,
        saveBudgets,
        wallets,
        categories,
        fetchTransactions,
        fetchBudgets,
        fetchWallets,
        fetchCategories,
        fetchDashboardSummary,
        createBudget,
        updateProfile,
        exportBasicReport,
        exportAdvancedReport,
        activatePremiumTrial,
        dashboardSummary,
        stats,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
