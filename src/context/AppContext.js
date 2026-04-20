// src/context/AppContext.js
// Giữ nguyên toàn bộ interface cũ (login/register/addTransaction/...)
// Chỉ thay phần gọi backend → Lutaco API
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { api, saveTokens, clearTokens, loadTokensFromStorage } from '../services/api';

const USER_KEY = '@tlmoney_user';

function catIcon(name = '') {
  const n = name.toLowerCase();
  if (n.includes('ăn') || n.includes('food'))           return '🍜';
  if (n.includes('di chuyển') || n.includes('xe'))      return '🚌';
  if (n.includes('mua') || n.includes('shopping'))      return '🛒';
  if (n.includes('nhà') || n.includes('điện'))          return '🏠';
  if (n.includes('giải trí') || n.includes('netflix'))  return '🎬';
  if (n.includes('sức khỏe'))                           return '💊';
  if (n.includes('coffee') || n.includes('cà phê'))     return '☕';
  if (n.includes('thu nhập') || n.includes('lương'))    return '💼';
  return '💰';
}
function catBg(type = '') { return type === 'INCOME' ? '#eefaf5' : '#fff3ee'; }
function budgetColor(status = '') {
  if (status === 'DANGER')  return '#ef4444';
  if (status === 'WARNING') return '#f59e0b';
  return '#10b981';
}

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [user,         setUser]         = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [budgets,      setBudgets]      = useState([]);
  const [wallets,      setWallets]      = useState([]);
  const [categories,   setCategories]   = useState([]);
  const [stats,        setStats]        = useState({ thu: 0, chi: 0, balance: 0 });
  const [loading,      setLoading]      = useState(true);

  const calcStats = (txList) => {
    const thu = txList.filter(t => t.amt > 0).reduce((s, t) => s + t.amt, 0);
    const chi = txList.filter(t => t.amt < 0).reduce((s, t) => s + Math.abs(t.amt), 0);
    setStats({ thu, chi, balance: thu - chi });
  };

  useEffect(() => {
    (async () => {
      try {
        await loadTokensFromStorage();
        const userRaw = await AsyncStorage.getItem(USER_KEY);
        if (userRaw) {
          setUser(JSON.parse(userRaw));
          await Promise.all([_fetchTxs(), _fetchBudgets(), _fetchWallets(), _fetchCats()]).catch(() => {});
        }
      } catch {}
      setLoading(false);
    })();
  }, []);

  const _fetchTxs = async () => {
    try {
      const res  = await api.get('/api/v1/transactions?page=1&size=100');
      const list = (res?.data?.content || []).map(tx => ({
        id:         tx.id,
        name:       tx.note || tx.categoryName || 'Giao dịch',
        cat:        tx.categoryName || 'Khác',
        categoryId: tx.categoryId,
        walletId:   tx.walletId,
        icon:       catIcon(tx.categoryName),
        bg:         catBg(tx.categoryType?.value),
        amt:        tx.categoryType?.value === 'EXPENSE' ? -Math.abs(tx.amount) : Math.abs(tx.amount),
        date:       tx.transactionDate?.split('T')[0] || '',
        time:       tx.transactionDate?.split('T')[1]?.slice(0, 5) || '00:00',
      }));
      setTransactions(list);
      calcStats(list);
    } catch {}
  };

  const _fetchBudgets = async () => {
    try {
      const res  = await api.get('/api/v1/budgets?page=1&size=50');
      const list = (res?.data?.content || []).map(b => ({
        id: b.id, name: b.categoryName || b.name,
        icon: catIcon(b.categoryName), ibg: '#fff3ee',
        color: budgetColor(b.status?.value),
        spent: b.actualAmount || 0, total: b.targetAmount || 0,
        n: 0, warn: (b.percentage || 0) >= 0.8,
        categoryId: b.categoryId, period: b.period?.value,
        startDate: b.startDate, endDate: b.endDate,
        percentage: b.percentage || 0, status: b.status?.value,
      }));
      setBudgets(list);
    } catch {}
  };

  const _fetchWallets   = async () => { try { const r = await api.get('/api/v1/wallets'); setWallets(r?.data || []); } catch {} };
  const _fetchCats      = async () => { try { const r = await api.get('/api/v1/categories?page=1&size=100'); setCategories(r?.data?.content || []); } catch {} };

  const fetchTransactions = useCallback(_fetchTxs,      []);
  const fetchBudgets      = useCallback(_fetchBudgets,  []);
  const fetchWallets      = useCallback(_fetchWallets,  []);
  const fetchCategories   = useCallback(_fetchCats,     []);

  // login(email, password) — giữ nguyên signature cũ
  const login = useCallback(async (usernameOrEmail, password) => {
    try {
      const res = await api.post('/api/v1/auth/login', { username: usernameOrEmail, password });
      const { accessToken, refreshToken } = res?.data || {};
      if (!accessToken) throw new Error('Không nhận được token');
      await saveTokens(accessToken, refreshToken);
      const me = await api.get('/api/v1/users/me');
      const u  = me?.data;
      const userInfo = { id: u?.id, name: u?.fullName || u?.username, email: u?.email || usernameOrEmail, username: u?.username, plan: u?.userPlan?.value || 'FREEMIUM' };
      setUser(userInfo);
      await AsyncStorage.setItem(USER_KEY, JSON.stringify(userInfo));
      await Promise.all([_fetchTxs(), _fetchBudgets(), _fetchWallets(), _fetchCats()]);
      return { ok: true };
    } catch (e) { return { ok: false, msg: e.message || 'Đăng nhập thất bại' }; }
  }, []);

  // register(name, email, password) — giữ nguyên signature cũ
  const register = useCallback(async (name, email, password) => {
    try {
      const base     = email.split('@')[0].replace(/[^a-zA-Z0-9]/g, '');
      const username = (base.length >= 6 ? base : base + '123456').slice(0, 20);
      await api.post('/api/v1/auth/register', { username, password, fullName: name, email, gender: 'OTHER' });
      return { ok: true };
    } catch (e) { return { ok: false, msg: e.message || 'Đăng ký thất bại' }; }
  }, []);

  // logout() — giữ nguyên signature cũ
  const logout = useCallback(async () => {
    try { await api.post('/api/v1/auth/logout'); } catch {}
    await clearTokens();
    await AsyncStorage.removeItem(USER_KEY);
    setUser(null); setTransactions([]); setBudgets([]); setWallets([]);
    setStats({ thu: 0, chi: 0, balance: 0 });
  }, []);

  // addTransaction({ name, cat, icon, bg, amt, date, time }) — giữ nguyên signature cũ
  const addTransaction = useCallback(async ({ name, cat, icon, bg, amt, date, time }) => {
    const catObj   = categories.find(c => c.categoryName?.toLowerCase() === cat?.toLowerCase());
    const categoryId = catObj?.id;
    const walletId   = wallets[0]?.id;

    try {
      if (categoryId && walletId) {
        await api.post('/api/v1/transactions', {
          categoryId, walletId,
          amount: Math.abs(amt),
          transactionDate: `${date}T${time || '00:00'}:00`,
          note: name,
        });
        await _fetchTxs();
        return { ok: true };
      }
    } catch {}

    // Fallback local nếu không có wallet/category
    const tx   = { id: Date.now().toString(), name, cat, icon, bg, amt: Number(amt), date, time };
    const next = [tx, ...transactions];
    setTransactions(next);
    calcStats(next);
    return tx;
  }, [categories, wallets, transactions]);

  // deleteTransaction(id) — giữ nguyên signature cũ
  const deleteTransaction = useCallback(async (id) => {
    try {
      const tx       = transactions.find(t => t.id === id);
      const walletId = tx?.walletId || wallets[0]?.id || '';
      await api.patch(`/api/v1/transactions/${id}/${walletId}/disable`);
    } catch {}
    const next = transactions.filter(t => t.id !== id);
    setTransactions(next);
    calcStats(next);
  }, [transactions, wallets]);

  // createBudget — mới thêm cho BudgetScreen
  const createBudget = useCallback(async ({ categoryId, name, targetAmount, period, startDate }) => {
    try {
      await api.post('/api/v1/budgets', { categoryId, name, targetAmount, period, startDate });
      await _fetchBudgets();
      return { ok: true };
    } catch (e) { return { ok: false, msg: e.message }; }
  }, []);

  // saveBudgets(list) — giữ nguyên signature cũ
  const saveBudgets = useCallback(async (list) => { setBudgets(list); }, []);

  return (
    <AppContext.Provider value={{
      loading,
      user, login, register, logout,
      transactions, addTransaction, deleteTransaction,
      budgets, saveBudgets,
      wallets, categories,
      fetchTransactions, fetchBudgets, fetchWallets, fetchCategories, createBudget,
      stats,
    }}>
      {children}
    </AppContext.Provider>
  );
}

export const useApp = () => useContext(AppContext);
