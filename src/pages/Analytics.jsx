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
  ChartNoAxesCombined,
  CalendarDays,
  Target,
  IndianRupee,
  Lightbulb,
  ArrowUpRight,
  ArrowDownRight,
  Minus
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

function Analytics({ transactions = [] }) {
  const analytics = useMemo(() => {
    const monthlyData = {};
    const categoryData = {};
    const expenseDates = new Set();

    transactions.forEach((transaction) => {
      const amount = Number(transaction.amount) || 0;
      const date = new Date(`${transaction.date}T00:00:00`);

      if (Number.isNaN(date.getTime())) {
        return;
      }

      const monthKey = `${date.getFullYear()}-${String(
        date.getMonth() + 1
      ).padStart(2, '0')}`;

      const month = date.toLocaleString('en-IN', {
        month: 'short',
        year: 'numeric'
      });

      if (!monthlyData[monthKey]) {
        monthlyData[monthKey] = {
          month,
          monthKey,
          income: 0,
          expenses: 0
        };
      }

      if (transaction.type === 'income') {
        monthlyData[monthKey].income += amount;
      } else if (transaction.type === 'expense') {
        monthlyData[monthKey].expenses += amount;

        const category = transaction.category || 'Uncategorized';

        categoryData[category] =
          (categoryData[category] || 0) + amount;

        expenseDates.add(transaction.date);
      }
    });

    const categories = Object.entries(categoryData)
      .map(([name, value]) => ({ name, value }))
      .sort((a, b) => b.value - a.value);

    const monthly = Object.values(monthlyData).sort(
      (a, b) => a.monthKey.localeCompare(b.monthKey)
    );

    const totalIncome = transactions
      .filter((item) => item.type === 'income')
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const totalExpenses = transactions
      .filter((item) => item.type === 'expense')
      .reduce((sum, item) => sum + (Number(item.amount) || 0), 0);

    const monthlyExpenses = monthly.filter(
      (item) => item.expenses > 0
    );

    const latestMonth = monthlyExpenses.length
      ? monthlyExpenses[monthlyExpenses.length - 1]
      : null;

    const previousMonth = monthlyExpenses.length > 1
      ? monthlyExpenses[monthlyExpenses.length - 2]
      : null;

    let monthlyChange = null;

    if (latestMonth && previousMonth) {
      const difference =
        latestMonth.expenses - previousMonth.expenses;

      const percentage =
        previousMonth.expenses > 0
          ? (difference / previousMonth.expenses) * 100
          : 100;

      monthlyChange = {
        difference,
        percentage,
        direction:
          difference > 0
            ? 'increase'
            : difference < 0
              ? 'decrease'
              : 'unchanged',
        latestMonth: latestMonth.month,
        previousMonth: previousMonth.month
      };
    }

    const averageDailySpending =
      expenseDates.size > 0
        ? totalExpenses / expenseDates.size
        : 0;

    const topCategory = categories[0] || null;

    return {
      monthly,
      categories,
      totalIncome,
      totalExpenses,
      balance: totalIncome - totalExpenses,
      monthlyChange,
      averageDailySpending,
      expenseDays: expenseDates.size,
      topCategory,
      topCategories: categories.slice(0, 5)
    };
  }, [transactions]);

  const formatCurrency = (value) =>
    `₹${Number(value).toLocaleString('en-IN', {
      maximumFractionDigits: 2
    })}`;

  const formatPercentage = (value) =>
    `${Math.abs(value).toFixed(1)}%`;

  const getInsights = () => {
    const insights = [];

    if (analytics.totalExpenses === 0) {
      return [
        {
          title: 'No spending data yet',
          description:
            'Add expense transactions to start receiving personalized spending insights.',
          icon: Lightbulb,
          type: 'neutral'
        }
      ];
    }

    if (analytics.topCategory) {
      const percentage =
        (analytics.topCategory.value / analytics.totalExpenses) * 100;

      insights.push({
        title: 'Your biggest spending category',
        description: `${analytics.topCategory.name} accounts for ${percentage.toFixed(1)}% of your total expenses.`,
        icon: Target,
        type: 'neutral'
      });
    }

    if (analytics.monthlyChange) {
      const change = analytics.monthlyChange;

      if (change.direction === 'increase') {
        insights.push({
          title: 'Expenses increased',
          description: `Your expenses increased by ${formatCurrency(change.difference)} (${formatPercentage(change.percentage)}) compared with ${change.previousMonth}.`,
          icon: TrendingUp,
          type: 'warning'
        });
      } else if (change.direction === 'decrease') {
        insights.push({
          title: 'Expenses decreased',
          description: `Your expenses decreased by ${formatCurrency(change.difference)} (${formatPercentage(change.percentage)}) compared with ${change.previousMonth}.`,
          icon: TrendingDown,
          type: 'positive'
        });
      } else {
        insights.push({
          title: 'Spending remained stable',
          description: `Your expenses remained unchanged compared with ${change.previousMonth}.`,
          icon: Minus,
          type: 'neutral'
        });
      }
    } else {
      insights.push({
        title: 'More history needed',
        description:
          'Record expenses across another month to see your month-over-month spending trend.',
        icon: CalendarDays,
        type: 'neutral'
      });
    }

    if (analytics.averageDailySpending > 0) {
      insights.push({
        title: 'Average daily spending',
        description: `You spend an average of ${formatCurrency(analytics.averageDailySpending)} on days when you record expenses.`,
        icon: IndianRupee,
        type: 'neutral'
      });
    }

    return insights;
  };

  const insights = getInsights();

  const monthlyChange = analytics.monthlyChange;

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
            <p className="empty-message">
              No transaction data available.
            </p>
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
            <p className="empty-message">
              No expense data available.
            </p>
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
                  <Legend />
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
            {analytics.categories.map((category) => {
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

      <section className="panel insights-panel">
        <div className="panel-header">
          <div>
            <h3>Transaction Insights</h3>
            <p>Understand your recent spending behavior.</p>
          </div>
          <Lightbulb size={21} color="#f59e0b" />
        </div>

        <div className="insights-grid">
          <div className="insight-card">
            <div className="insight-card-icon blue">
              <CalendarDays size={20} />
            </div>
            <span>Average Daily Spending</span>
            <h3>{formatCurrency(analytics.averageDailySpending)}</h3>
            <p>
              Across {analytics.expenseDays} day
              {analytics.expenseDays === 1 ? '' : 's'} with expenses
            </p>
          </div>

          <div className="insight-card">
            <div className="insight-card-icon orange">
              <Target size={20} />
            </div>
            <span>Highest Spending Category</span>
            <h3>{analytics.topCategory?.name || 'No data'}</h3>
            <p>
              {analytics.topCategory
                ? formatCurrency(analytics.topCategory.value)
                : 'No expenses recorded'}
            </p>
          </div>

          <div className="insight-card">
            <div className="insight-card-icon green">
              {monthlyChange?.direction === 'increase' ? (
                <ArrowUpRight size={20} />
              ) : monthlyChange?.direction === 'decrease' ? (
                <ArrowDownRight size={20} />
              ) : (
                <Minus size={20} />
              )}
            </div>
            <span>Monthly Expense Change</span>

            <h3>
              {monthlyChange
                ? formatPercentage(monthlyChange.percentage)
                : 'Not available'}
            </h3>

            <p>
              {monthlyChange
                ? monthlyChange.direction === 'increase'
                  ? 'Increase from previous month'
                  : monthlyChange.direction === 'decrease'
                    ? 'Decrease from previous month'
                    : 'No change from previous month'
                : 'Record expenses in two months'}
            </p>
          </div>
        </div>

        {monthlyChange && (
          <div className={`monthly-trend ${monthlyChange.direction}`}>
            {monthlyChange.direction === 'increase' ? (
              <TrendingUp size={19} />
            ) : monthlyChange.direction === 'decrease' ? (
              <TrendingDown size={19} />
            ) : (
              <Minus size={19} />
            )}

            <span>
              Expenses {monthlyChange.direction === 'unchanged'
                ? 'remained unchanged'
                : `${monthlyChange.direction}d by ${formatCurrency(
                    Math.abs(monthlyChange.difference)
                  )}`}
              {' '}compared with {monthlyChange.previousMonth}.
            </span>
          </div>
        )}
      </section>

      <section className="panel top-categories-panel">
        <div className="panel-header">
          <div>
            <h3>Top Spending Categories</h3>
            <p>Your five largest expense categories.</p>
          </div>
          <Target size={20} color="#315efb" />
        </div>

        {analytics.topCategories.length === 0 ? (
          <p className="empty-message">
            No category spending data available.
          </p>
        ) : (
          <div className="top-category-list">
            {analytics.topCategories.map((category, index) => {
              const percentage =
                analytics.totalExpenses > 0
                  ? (category.value / analytics.totalExpenses) * 100
                  : 0;

              return (
                <div className="top-category-row" key={category.name}>
                  <div className="top-category-heading">
                    <div className="top-category-name">
                      <span className="category-rank">
                        {index + 1}
                      </span>
                      <strong>{category.name}</strong>
                    </div>

                    <strong>{formatCurrency(category.value)}</strong>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>{percentage.toFixed(1)}% of total expenses</small>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel financial-insights-panel">
        <div className="panel-header">
          <div>
            <h3>Financial Observations</h3>
            <p>Automatically generated insights from your transactions.</p>
          </div>
          <Lightbulb size={20} color="#f59e0b" />
        </div>

        <div className="financial-insights-list">
          {insights.map((insight, index) => {
            const InsightIcon = insight.icon;

            return (
              <div
                className={`financial-insight ${insight.type}`}
                key={`${insight.title}-${index}`}
              >
                <div className="financial-insight-icon">
                  <InsightIcon size={19} />
                </div>

                <div>
                  <strong>{insight.title}</strong>
                  <p>{insight.description}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}

export default Analytics;