
import { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, NavLink } from 'react-router-dom';

import {
  LayoutDashboard,
  ArrowLeftRight,
  Wallet,
  ChartNoAxesCombined,
  Target,
  Settings,
  IndianRupee,
  Repeat,
  Tags,
  FileText
} from 'lucide-react';

import Dashboard from './pages/Dashboard';
import Transactions from './pages/Transactions';
import Budgets from './pages/Budgets';
import Goals from './pages/Goals';
import Analytics from './pages/Analytics';
import Categories from './pages/Categories';
import Recurring from './pages/Recurring';
import Reports from './pages/Reports';
import SettingsPage from './pages/Settings';

import { defaultCategories } from './data/categories';
import { transactions as initialTransactions } from './data/transactions';

import './index.css';

function App() {
  // Transaction state
  const [transactions, setTransactions] = useState(() => {
    try {
      const savedTransactions = localStorage.getItem('expenseflow_transactions');

      return savedTransactions
        ? JSON.parse(savedTransactions)
        : initialTransactions;
    } catch (error) {
      console.error('Could not load saved transactions:', error);
      return initialTransactions;
    }
  });

  // Budget state
  const [budgets, setBudgets] = useState(() => {
    try {
      const saved = localStorage.getItem('expenseflow_budgets');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Could not load budgets:', error);
      return [];
    }
  });

  // Goals state
  const [goals, setGoals] = useState(() => {
    try {
      const saved = localStorage.getItem('expenseflow_goals');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Could not load goals:', error);
      return [];
    }
  });

  // Recurring payments state
  const [payments, setPayments] = useState(() => {
    try {
      const saved = localStorage.getItem('expenseflow_payments');
      return saved ? JSON.parse(saved) : [];
    } catch (error) {
      console.error('Could not load recurring payments:', error);
      return [];
    }
  });

  // Categories state
  const [categories, setCategories] = useState(() => {
    try {
      const savedCategories = localStorage.getItem('expenseflow_categories');

      return savedCategories
        ? JSON.parse(savedCategories)
        : defaultCategories;
    } catch (error) {
      console.error('Could not load categories:', error);
      return defaultCategories;
    }
  });

  // Save transactions
  useEffect(() => {
    localStorage.setItem(
      'expenseflow_transactions',
      JSON.stringify(transactions)
    );
  }, [transactions]);

  // Save categories
  useEffect(() => {
    localStorage.setItem(
      'expenseflow_categories',
      JSON.stringify(categories)
    );
  }, [categories]);

  // Save budgets
  useEffect(() => {
    localStorage.setItem(
      'expenseflow_budgets',
      JSON.stringify(budgets)
    );
  }, [budgets]);

  // Save goals
  useEffect(() => {
    localStorage.setItem(
      'expenseflow_goals',
      JSON.stringify(goals)
    );
  }, [goals]);

  // Save recurring payments
  useEffect(() => {
    localStorage.setItem(
      'expenseflow_payments',
      JSON.stringify(payments)
    );
  }, [payments]);

  // Sidebar menu items
  const menuItems = [
    { label: 'Dashboard', path: '/', icon: LayoutDashboard },
    { label: 'Transactions', path: '/transactions', icon: ArrowLeftRight },
    { label: 'Budgets', path: '/budgets', icon: Wallet },
    { label: 'Analytics', path: '/analytics', icon: ChartNoAxesCombined },
    { label: 'Savings Goals', path: '/goals', icon: Target },
    { label: 'Recurring Payments', path: '/recurring', icon: Repeat },
    { label: 'Categories', path: '/categories', icon: Tags },
    { label: 'Reports', path: '/reports', icon: FileText }
  ];

  return (
    <BrowserRouter>
      <div className="app-layout">
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">
              <IndianRupee size={22} />
            </div>
            <h2>ExpenseFlow</h2>
          </div>

          <p className="menu-heading">MENU</p>

          <nav>
            {menuItems.map((item) => {
              const Icon = item.icon;

              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.path === '/'}
                  className={({ isActive }) =>
                    `nav-item ${isActive ? 'active' : ''}`
                  }
                >
                  <Icon size={19} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>

          <div className="sidebar-bottom">
            <NavLink
  to="/settings"
  className={({ isActive }) =>
    `nav-item ${isActive ? 'active' : ''}`
  }
>
  <Settings size={19} />
  <span>Settings</span>
</NavLink>

            <div className="profile">
              <div className="avatar">U</div>
              <div>
                <strong>My Account</strong>
                <small>Personal Finance</small>
              </div>
            </div>
          </div>
        </aside>

        <main className="main-content">
          <Routes>
            <Route
              path="/"
              element={
                <Dashboard
                  transactions={transactions}
                  budgets={budgets}
                />
              }
            />

            <Route
              path="/transactions"
              element={
                <Transactions
                    transactions={transactions}
                    setTransactions={setTransactions}
                    categories={categories}
                />
              }
            />

            <Route
              path="/budgets"
              element={
                <Budgets
                  budgets={budgets}
                  setBudgets={setBudgets}
                  transactions={transactions}
                />
              }
            />

            <Route
              path="/goals"
              element={
                <Goals
                  goals={goals}
                  setGoals={setGoals}
                />
              }
            />

            <Route
              path="/analytics"
              element={
                <Analytics transactions={transactions} />
              }
            />

            <Route
              path="/recurring"
              element={
                <Recurring
                  payments={payments}
                  setPayments={setPayments}
                />
              }
            />

            <Route
              path="/categories"
              element={
                <Categories
                  categories={categories}
                  setCategories={setCategories}
                />
              }
            />

            <Route
                path="/reports"
                element={<Reports transactions={transactions} />}
            />

            <Route
  path="/settings"
  element={
    <SettingsPage
      transactions={transactions}
      budgets={budgets}
      goals={goals}
      payments={payments}
      categories={categories}
      setTransactions={setTransactions}
      setBudgets={setBudgets}
      setGoals={setGoals}
      setPayments={setPayments}
      setCategories={setCategories}
    />
  }
/>


            <Route
              path="*"
              element={<h2>Page coming soon!</h2>}
            />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
