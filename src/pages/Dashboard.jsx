
import {
  Wallet,
  Bell,
  Search,
  Plus,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

function Dashboard({ transactions, budgets }) {
  const totalIncome = transactions
    .filter((item) => item.type === 'income')
    .reduce((sum, item) => sum + item.amount, 0);

  const totalExpenses = transactions
    .filter((item) => item.type === 'expense')
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = totalIncome - totalExpenses;
  const totalBudget = budgets.reduce(
  (sum, budget) => sum + Number(budget.limit),
   0
  );

    const remainingBudget = totalBudget - totalExpenses;

    const budgetPercentage =
        totalBudget > 0
        ? Math.min((totalExpenses / totalBudget) * 100, 100)
        : 0;

  return (
    <div className="dashboard-page">
      <header className="topbar">
        <div>
          <h1>Dashboard</h1>
          <p>Welcome back! Here's your financial overview.</p>
        </div>

        <div className="topbar-actions">
          <div className="search-box">
            <Search size={18} />
            <input placeholder="Search..." />
          </div>

          <button className="icon-button" aria-label="Notifications">
            <Bell size={19} />
          </button>
        </div>
      </header>

      <section className="summary-grid">
        <div className="summary-card balance-card">
          <div className="card-top">
            <span>Total Balance</span>
            <div className="summary-icon blue">
              <Wallet size={21} />
            </div>
          </div>
          <h2>₹{balance.toLocaleString('en-IN')}</h2>
          <p>Your available balance</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            <span>Total Income</span>
            <div className="summary-icon green">
              <ArrowDownRight size={21} />
            </div>
          </div>
          <h2>₹{totalIncome.toLocaleString('en-IN')}</h2>
          <p className="positive">Money received</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            <span>Total Expenses</span>
            <div className="summary-icon red">
              <ArrowUpRight size={21} />
            </div>
          </div>
          <h2>₹{totalExpenses.toLocaleString('en-IN')}</h2>
          <p className="negative">Money spent</p>
        </div>
      </section>

      <section className="content-grid">
        <div className="panel transactions-panel">
          <div className="panel-header">
            <div>
              <h3>Recent Transactions</h3>
              <p>Your latest financial activities</p>
            </div>
          </div>

          <div className="transaction-list">
            {[...transactions]
                .sort((a, b) => new Date(b.date) - new Date(a.date))
                .slice(0, 6)
                .map((item) => (
              <div className="transaction-item" key={item.id}>
                <div className="transaction-icon">
                  {item.type === 'income' ? (
                    <ArrowDownRight className="income-color" />
                  ) : (
                    <ArrowUpRight className="expense-color" />
                  )}
                </div>

                <div className="transaction-details">
                  <strong>{item.title}</strong>
                  <small>{item.category} · {item.date}</small>
                </div>

                <strong
                  className={
                    item.type === 'income'
                      ? 'income-color'
                      : 'expense-color'
                  }
                >
                  {item.type === 'income' ? '+' : '-'}
                  ₹{item.amount.toLocaleString('en-IN')}
                </strong>
              </div>
            ))}

            {transactions.length === 0 && (
              <p className="empty-message">No transactions yet. Add your first transaction!</p>
            )}
          </div>
        </div>

        <div className="panel budget-panel">
  <div className="panel-header">
    <div>
      <h3>Monthly Budget</h3>
      <p>Your spending progress</p>
    </div>
  </div>

  <div className="budget-amount">
    <h2>₹{totalExpenses.toLocaleString('en-IN')}</h2>
    <span>of ₹{totalBudget.toLocaleString('en-IN')}</span>
  </div>

  <div className="progress-track">
    <div
      className="progress-fill"
      style={{ width: `${budgetPercentage}%` }}
    />
  </div>

  <p className="budget-note">
    {totalBudget === 0
      ? 'Create a budget to track your spending.'
      : `₹${remainingBudget.toLocaleString('en-IN')} ${
          remainingBudget >= 0 ? 'remaining' : 'over budget'
        }`}
  </p>
</div>
      </section>
    </div>
  );
}

export default Dashboard;
