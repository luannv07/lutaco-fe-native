// App.js – TLMoney v2
// SDK 54 · Expo Go · AsyncStorage persistence + Auth state
import React, { useState, useEffect } from 'react';
import { View, ActivityIndicator } from 'react-native';

import { AppProvider, useApp } from './src/context/AppContext';

import LoginScreen          from './src/screens/LoginScreen';
import DashboardScreen      from './src/screens/DashboardScreen';
import AddTransactionScreen from './src/screens/AddTransactionScreen';
import StatisticsScreen     from './src/screens/StatisticsScreen';
import TransactionsScreen   from './src/screens/TransactionsScreen';
import BudgetScreen         from './src/screens/BudgetScreen';
import ProfileScreen        from './src/screens/ProfileScreen';

// ─── Inner navigator (has access to AppContext) ───────────────────────────────
function Navigator() {
  const { loading, user } = useApp();
  const [screen, setScreen] = useState(null);

  // Once loading done, decide start screen
  useEffect(() => {
    if (!loading) {
      setScreen(user ? 'dashboard' : 'login');
    }
  }, [loading, user]);

  const nav = (to) => setScreen(to);

  if (loading || screen === null) {
    return (
      <View style={{ flex:1, backgroundColor:'#0d0d0d', justifyContent:'center', alignItems:'center' }}>
        <ActivityIndicator color="#ff5c35" size="large" />
      </View>
    );
  }

  switch (screen) {
    case 'login':        return <LoginScreen          nav={nav} />;
    case 'dashboard':    return <DashboardScreen      nav={nav} />;
    case 'add':          return <AddTransactionScreen nav={nav} />;
    case 'statistics':   return <StatisticsScreen     nav={nav} />;
    case 'transactions': return <TransactionsScreen   nav={nav} />;
    case 'budget':       return <BudgetScreen         nav={nav} />;
    case 'profile':      return <ProfileScreen        nav={nav} />;
    default:             return <LoginScreen          nav={nav} />;
  }
}

// ─── Root ─────────────────────────────────────────────────────────────────────
export default function App() {
  return (
    <AppProvider>
      <Navigator />
    </AppProvider>
  );
}
