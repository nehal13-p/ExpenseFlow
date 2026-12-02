
import { useMemo, useState } from 'react';
import {
  FileText,
  TrendingUp,
  TrendingDown,
  Wallet,
  PiggyBank,
  Download,
  CalendarDays,
  Award,
  ArrowUpRight
} from 'lucide-react';

import {
  filterTransactionsByDate,
  calculateFinancialReport,
  formatReportCurrency
} from '../utils/reportUtils';

function Reports({ transactions }) {
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  const filteredTransactions = useMemo(
    () => filterTransactionsByDate(transactions, startDate, endDate),
    [transactions, startDate, endDate]
  );

  const report = useMemo(
    () => calculateFinancialReport(filteredTransactions),
    [filteredTransactions]
  );

  const handleReset = () => {
    setStartDate('');
    setEndDate('');
  };

  const handleExport = () => {
    const headers = [
      'Month',
      'Income',
      'Expenses',
      'Balance'
    ];

    const rows = report.monthly.map((item) => [
      item.month,
      item.income,
      item.expenses,
      item.balance
    ]);

    const csv = [
      headers.join(','),
      ...rows.map((row) => row.join(','))
    ].join('\n');

    const blob = new Blob([csv], {
      type: 'text/csv;charset=utf-8;'
    });

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = 'expenseflow-financial-report.csv';

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const formatPercentage = (value) => `${value.toFixed(1)}%`;

  return (
    <div className="reports-page">
      <header className="transactions-heading">
        <div>
          <h1>Financial Reports</h1>
          <p>Review your financial performance and spending habits.</p>
        </div>

        <button
          className="export-button"
          onClick={handleExport}
          disabled={report.monthly.length === 0}
        >
          <Download size={18} />
          Export Report
        </button>
      </header>

      <section className="panel report-filter">
        <div className="report-filter-heading">
          <div>
            <CalendarDays size={20} />
            <h3>Report Period</h3>
          </div>

          <button
            className="report-reset-button"
            onClick={handleReset}
          >
            Clear dates
          </button>
        </div>

        <div className="report-date-fields">
          <label>
            Start Date
            <input
              type="date"
              value={startDate}
              max={endDate || undefined}
              onChange={(event) => setStartDate(event.target.value)}
            />
          </label>

          <label>
            End Date
            <input
              type="date"
              value={endDate}
              min={startDate || undefined}
              onChange={(event) => setEndDate(event.target.value)}
            />
          </label>
        </div>

        <p className="report-filter-note">
          Showing {report.transactionCount} matching transactions.
        </p>
      </section>

      <section className="summary-grid">
        <div className="summary-card">
          <div className="card-top">
            Total Income
            <span className="summary-icon green">
              <TrendingUp size={20} />
            </span>
          </div>
          <h2>{formatReportCurrency(report.totalIncome)}</h2>
          <p>Income in selected period</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Total Expenses
            <span className="summary-icon red">
              <TrendingDown size={20} />
            </span>
          </div>
          <h2>{formatReportCurrency(report.totalExpenses)}</h2>
          <p>Spending in selected period</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Net Balance
            <span className="summary-icon blue">
              <Wallet size={20} />
            </span>
          </div>
          <h2>{formatReportCurrency(report.balance)}</h2>
          <p>Income minus expenses</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Savings Rate
            <span className="summary-icon green">
              <PiggyBank size={20} />
            </span>
          </div>
          <h2>{formatPercentage(report.savingsRate)}</h2>
          <p>Percentage of income remaining</p>
        </div>
      </section>

      <section className="report-insights">
        <div className="panel report-insight-card">
          <div className="report-insight-icon">
            <Award size={21} />
          </div>

          <div>
            <p>Highest Spending Category</p>
            <h3>
              {report.highestSpendingCategory?.name || 'No data'}
            </h3>
            <strong>
              {formatReportCurrency(
                report.highestSpendingCategory?.amount || 0
              )}
            </strong>
          </div>
        </div>

        <div className="panel report-insight-card">
          <div className="report-insight-icon">
            <ArrowUpRight size={21} />
          </div>

          <div>
            <p>Lowest Spending Category</p>
            <h3>
              {report.lowestSpendingCategory?.name || 'No data'}
            </h3>
            <strong>
              {formatReportCurrency(
                report.lowestSpendingCategory?.amount || 0
              )}
            </strong>
          </div>
        </div>
      </section>

      <section className="panel report-category-panel">
        <div className="panel-header">
          <div>
            <h3>Category Spending Analysis</h3>
            <p>Understand how your expenses are distributed.</p>
          </div>
        </div>

        {report.categories.length === 0 ? (
          <p className="empty-message">
            No expense data available for this period.
          </p>
        ) : (
          <div className="report-category-list">
            {report.categories.map((category) => {
              const percentage =
                report.totalExpenses > 0
                  ? (category.amount / report.totalExpenses) * 100
                  : 0;

              return (
                <div
                  className="report-category-row"
                  key={category.name}
                >
                  <div className="report-category-info">
                    <strong>{category.name}</strong>
                    <span>
                      {formatReportCurrency(category.amount)}
                    </span>
                  </div>

                  <div className="progress-track">
                    <div
                      className="progress-fill"
                      style={{ width: `${percentage}%` }}
                    />
                  </div>

                  <small>{formatPercentage(percentage)} of expenses</small>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="panel report-monthly-panel">
        <div className="panel-header">
          <div>
            <h3>Monthly Financial Summary</h3>
            <p>Income, expenses and balance for each month.</p>
          </div>
        </div>

        {report.monthly.length === 0 ? (
          <p className="empty-message">
            No monthly data available for this period.
          </p>
        ) : (
          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Month</th>
                  <th>Income</th>
                  <th>Expenses</th>
                  <th>Balance</th>
                </tr>
              </thead>

              <tbody>
                {report.monthly.map((item) => (
                  <tr key={item.month}>
                    <td>{item.month}</td>
                    <td className="income-text">
                      {formatReportCurrency(item.income)}
                    </td>
                    <td className="expense-text">
                      {formatReportCurrency(item.expenses)}
                    </td>
                    <td>
                      {formatReportCurrency(item.balance)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default Reports;
