
import { useMemo } from 'react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

import {
  TrendingUp,
  TrendingDown,
  Wallet,
  ChartNoAxesCombined
} from 'lucide-react';

const COLORS = [
  '#315efb',
  '#16a36a',
  '#f59e0b',
  '#e35b4e',
  '#8b5cf6',
  '#06b6d4',
  '#ec4899',
  '#64748b'
];

function Analytics({ transactions }) {
  const analytics = useMemo(() => {
    const monthlyData = {};

    transactions.forEach((transaction) => {
      const date = new Date(`${transaction.date}T00:00:00`);
      const month = date.toLocaleString('en-IN', {
        month: 'short',
        year: 'numeric'
      });

      if (!monthlyData[month]) {
        monthlyData[month] = {
          month,
          income: 0,
          expenses: 0
        };
      }

      if (transaction.type === 'income') {
        monthlyData[month].income += Number(transaction.amount);
      } else {
        monthlyData[month].expenses += Number(transaction.amount);
      }
    });

    const categoryData = {};

    transactions
      .filter((item) => item.type === 'expense')
      .forEach((item) => {
        categoryData[item.category] =
          (categoryData[item.category] || 0) + Number(item.amount);
      });

    const categories = Object.entries(categoryData).map(
      ([name, value]) => ({ name, value })
    );

    const totalIncome = transactions
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    const totalExpenses = transactions
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + Number(item.amount), 0);

    return {
      monthly: Object.values(monthlyData).sort(
        (a, b) => new Date(a.month) - new Date(b.month)
      ),
      categories,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses
    };
  }, [transactions]);

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString('en-IN')}`;

  return (
    <div className="analytics-page">
      <header className="transactions-heading">
        <div>
          <h1>Analytics</h1>
          <p>Understand your financial habits and spending patterns.</p>
        </div>
      </header>

      <section className="summary-grid">
        <div className="summary-card">
          <div className="card-top">
            Total Income
            <span className="summary-icon green">
              <TrendingUp size={20} />
            </span>
          </div>
          <h2>{formatCurrency(analytics.totalIncome)}</h2>
          <p>Income from all transactions</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Total Expenses
            <span className="summary-icon red">
              <TrendingDown size={20} />
            </span>
          </div>
          <h2>{formatCurrency(analytics.totalExpenses)}</h2>
          <p>Expenses from all transactions</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Net Balance
            <span className="summary-icon blue">
              <Wallet size={20} />
            </span>
          </div>
          <h2>{formatCurrency(analytics.balance)}</h2>
          <p>Income minus expenses</p>
        </div>
      </section>

      <section className="analytics-grid">
        <div className="panel analytics-panel">
          <div className="panel-header">
            <div>
              <h3>Monthly Income vs Expenses</h3>
              <p>Compare your income and spending.</p>
            </div>
            <ChartNoAxesCombined size={20} color="#315efb" />
          </div>

          {analytics.monthly.length === 0 ? (
            <p className="empty-message">No transaction data available.</p>
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={analytics.monthly}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip formatter={formatCurrency} />
                  <Legend />
                  <Bar
                    dataKey="income"
                    name="Income"
                    fill="#16a36a"
                    radius={[5, 5, 0, 0]}
                  />
                  <Bar
                    dataKey="expenses"
                    name="Expenses"
                    fill="#e35b4e"
                    radius={[5, 5, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        <div className="panel analytics-panel">
          <div className="panel-header">
            <div>
              <h3>Expense Breakdown</h3>
              <p>Where your money goes.</p>
            </div>
          </div>

          {analytics.categories.length === 0 ? (
            <p className="empty-message">No expense data available.</p>
          ) : (
            <div className="chart-container">
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={analytics.categories}
                    dataKey="value"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    outerRadius={95}
                    label={({ name, percent }) =>
                      `${name} ${(percent * 100).toFixed(0)}%`
                    }
                  >
                    {analytics.categories.map((entry, index) => (
                      <Cell
                        key={entry.name}
                        fill={COLORS[index % COLORS.length]}
                      />
                    ))}
                  </Pie>
                  <Tooltip formatter={formatCurrency} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </section>

      <section className="panel category-panel">
        <div className="panel-header">
          <div>
            <h3>Category-wise Spending</h3>
            <p>Your expenses grouped by category.</p>
          </div>
        </div>

        {analytics.categories.length === 0 ? (
          <p className="empty-message">No expenses recorded yet.</p>
        ) : (
          <div className="category-list">
            {[...analytics.categories]
              .sort((a, b) => b.value - a.value)
              .map((category) => {
                const percentage =
                  analytics.totalExpenses > 0
                    ? (category.value / analytics.totalExpenses) * 100
                    : 0;

                return (
                  <div className="category-row" key={category.name}>
                    <div className="category-row-info">
                      <strong>{category.name}</strong>
                      <span>{formatCurrency(category.value)}</span>
                    </div>

                    <div className="progress-track">
                      <div
                        className="progress-fill"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>

                    <small>{percentage.toFixed(1)}% of expenses</small>
                  </div>
                );
              })}
          </div>
        )}
      </section>
    </div>
  );
}

export default Analytics;
