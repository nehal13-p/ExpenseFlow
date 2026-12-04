
import { useRef, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  Download,
  Upload,
  TrendingUp,
  TrendingDown,
  Receipt,
  Calculator,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';

import {
  downloadTransactionsCSV,
  parseTransactionsCSV
} from '../utils/csvUtils';

function Transactions({
  transactions,
  setTransactions,
  categories = [
    { id: 1, name: 'Food', type: 'expense' },
    { id: 2, name: 'Utilities', type: 'expense' },
    { id: 3, name: 'Entertainment', type: 'expense' },
    { id: 4, name: 'Transport', type: 'expense' },
    { id: 5, name: 'Shopping', type: 'expense' },
    { id: 6, name: 'Health', type: 'expense' },
    { id: 7, name: 'Salary', type: 'income' },
    { id: 8, name: 'Other', type: 'both' }
  ]
}) {
  const fileInputRef = useRef(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  const [sortBy, setSortBy] = useState('newest');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [minAmount, setMinAmount] = useState('');
  const [maxAmount, setMaxAmount] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedTransactions, setSelectedTransactions] = useState([]);

  const [form, setForm] = useState({
    title: '',
    category: '',
    date: '',
    amount: '',
    type: 'expense'
  });

  const filteredTransactions = transactions
    .filter((item) => {
      const searchTerm = search.toLowerCase();

      const matchesSearch =
        item.title.toLowerCase().includes(searchTerm) ||
        item.category.toLowerCase().includes(searchTerm);

      const matchesFilter =
        filter === 'all' || item.type === filter;

      const matchesCategory =
        categoryFilter === 'all' ||
        item.category === categoryFilter;

      const matchesStartDate =
        !startDate || item.date >= startDate;

      const matchesEndDate =
        !endDate || item.date <= endDate;

      const amount = Number(item.amount);

      const matchesMinAmount =
        minAmount === '' || amount >= Number(minAmount);

      const matchesMaxAmount =
        maxAmount === '' || amount <= Number(maxAmount);

      return (
        matchesSearch &&
        matchesFilter &&
        matchesCategory &&
        matchesStartDate &&
        matchesEndDate &&
        matchesMinAmount &&
        matchesMaxAmount
      );
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return a.date.localeCompare(b.date);

        case 'amount-high':
          return Number(b.amount) - Number(a.amount);

        case 'amount-low':
          return Number(a.amount) - Number(b.amount);

        case 'title':
          return a.title.localeCompare(b.title);

        case 'newest':
        default:
          return b.date.localeCompare(a.date);
      }
    });

  // Transaction summary statistics
  const totalIncome = filteredTransactions
    .filter((item) => item.type === 'income')
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalExpenses = filteredTransactions
    .filter((item) => item.type === 'expense')
    .reduce((total, item) => total + Number(item.amount), 0);

  const totalTransactions = filteredTransactions.length;

  const totalAmount = filteredTransactions.reduce(
    (total, item) => total + Number(item.amount),
    0
  );

  const averageTransaction =
    totalTransactions > 0
      ? totalAmount / totalTransactions
      : 0;

  const highestTransaction =
    filteredTransactions.length > 0
      ? filteredTransactions.reduce((highest, item) =>
          Number(item.amount) > Number(highest.amount)
            ? item
            : highest
        )
      : null;

  const lowestTransaction =
    filteredTransactions.length > 0
      ? filteredTransactions.reduce((lowest, item) =>
          Number(item.amount) < Number(lowest.amount)
            ? item
            : lowest
        )
      : null;

  const formatCurrency = (amount) =>
    `₹${Number(amount).toLocaleString('en-IN', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })}`;

  const toggleTransactionSelection = (id) => {
    setSelectedTransactions((previous) =>
      previous.includes(id)
        ? previous.filter((selectedId) => selectedId !== id)
        : [...previous, id]
    );
  };

  const toggleSelectAll = () => {
    const visibleIds = filteredTransactions.map((item) => item.id);

    const allVisibleSelected =
      visibleIds.length > 0 &&
      visibleIds.every((id) => selectedTransactions.includes(id));

    if (allVisibleSelected) {
      setSelectedTransactions((previous) =>
        previous.filter((id) => !visibleIds.includes(id))
      );
    } else {
      setSelectedTransactions((previous) =>
        [...new Set([...previous, ...visibleIds])]
      );
    }
  };

  const deleteSelectedTransactions = () => {
    if (selectedTransactions.length === 0) return;

    const confirmed = window.confirm(
      `Delete ${selectedTransactions.length} selected transaction(s)?`
    );

    if (!confirmed) return;

    setTransactions((previous) =>
      previous.filter(
        (item) => !selectedTransactions.includes(item.id)
      )
    );

    setSelectedTransactions([]);
  };

  const deleteTransaction = (id) => {
    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?'
    );

    if (!confirmed) return;

    setTransactions((previous) =>
      previous.filter((item) => item.id !== id)
    );

    setSelectedTransactions((previous) =>
      previous.filter((selectedId) => selectedId !== id)
    );
  };

  const resetForm = () => {
    setForm({
      title: '',
      category: '',
      date: '',
      amount: '',
      type: 'expense'
    });

    setEditingId(null);
    setShowForm(false);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    if (
      !form.title.trim() ||
      !form.category ||
      !form.date ||
      !form.amount ||
      Number(form.amount) <= 0
    ) {
      alert('Please fill in all fields with valid values.');
      return;
    }

    if (editingId !== null) {
      setTransactions((previous) =>
        previous.map((item) =>
          item.id === editingId
            ? {
                ...item,
                ...form,
                title: form.title.trim(),
                amount: Number(form.amount)
              }
            : item
        )
      );
    } else {
      const newTransaction = {
        id: Date.now(),
        ...form,
        title: form.title.trim(),
        amount: Number(form.amount)
      };

      setTransactions((previous) => [
        newTransaction,
        ...previous
      ]);
    }

    resetForm();
  };

  const handleEdit = (item) => {
    setForm({
      title: item.title,
      category: item.category,
      date: item.date,
      amount: String(item.amount),
      type: item.type
    });

    setEditingId(item.id);
    setShowForm(true);
  };

  const handleExportCSV = () => {
    downloadTransactionsCSV(transactions);
  };

  const handleImportCSV = async (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    try {
      const text = await file.text();

      const importedTransactions = parseTransactionsCSV(text);

      const existingIds = new Set(
        transactions.map((transaction) =>
          String(transaction.id)
        )
      );

      const newTransactions = importedTransactions.filter(
        (transaction) =>
          !existingIds.has(String(transaction.id))
      );

      if (newTransactions.length === 0) {
        alert('No new transactions to import.');
        return;
      }

      setTransactions((previous) => [
        ...previous,
        ...newTransactions
      ]);

      alert(
        `Import successful. ${newTransactions.length} transaction(s) added.`
      );
    } catch (error) {
      alert(
        error.message || 'Unable to import the selected CSV file.'
      );
    } finally {
      event.target.value = '';
    }
  };

  const resetFilters = () => {
    setSearch('');
    setFilter('all');
    setCategoryFilter('all');
    setSortBy('newest');
    setStartDate('');
    setEndDate('');
    setMinAmount('');
    setMaxAmount('');
  };

  const allVisibleSelected =
    filteredTransactions.length > 0 &&
    filteredTransactions.every((item) =>
      selectedTransactions.includes(item.id)
    );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Transactions</h1>
          <p>Manage your income and expenses</p>
        </div>

        <div className="header-actions">
          <button
            type="button"
            className="export-button"
            onClick={handleExportCSV}
          >
            <Download size={16} />
            Export CSV
          </button>

          <button
            type="button"
            className="export-button"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={16} />
            Import CSV
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".csv"
            hidden
            onChange={handleImportCSV}
          />

          <button
            type="button"
            className="primary-button"
            onClick={() => {
              setEditingId(null);
              setForm({
                title: '',
                category: '',
                date: '',
                amount: '',
                type: 'expense'
              });
              setShowForm(true);
            }}
          >
            <Plus size={18} />
            Add Transaction
          </button>
        </div>
      </div>

      {/* Transaction Summary Statistics */}
      <div className="transaction-summary-grid">
        <div className="summary-card">
          <div className="summary-card-header">
            <span>Total Transactions</span>
            <Receipt size={20} />
          </div>
          <h2>{totalTransactions}</h2>
          <p>Matching transactions</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Total Income</span>
            <TrendingUp size={20} />
          </div>
          <h2 className="income-text">
            {formatCurrency(totalIncome)}
          </h2>
          <p>Money received</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Total Expenses</span>
            <TrendingDown size={20} />
          </div>
          <h2 className="expense-text">
            {formatCurrency(totalExpenses)}
          </h2>
          <p>Money spent</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Average Transaction</span>
            <Calculator size={20} />
          </div>
          <h2>{formatCurrency(averageTransaction)}</h2>
          <p>Average transaction amount</p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Highest Transaction</span>
            <ArrowUpRight size={20} />
          </div>
          <h2>
            {highestTransaction
              ? formatCurrency(highestTransaction.amount)
              : formatCurrency(0)}
          </h2>
          <p>
            {highestTransaction
              ? highestTransaction.title
              : 'No transactions'}
          </p>
        </div>

        <div className="summary-card">
          <div className="summary-card-header">
            <span>Lowest Transaction</span>
            <ArrowDownRight size={20} />
          </div>
          <h2>
            {lowestTransaction
              ? formatCurrency(lowestTransaction.amount)
              : formatCurrency(0)}
          </h2>
          <p>
            {lowestTransaction
              ? lowestTransaction.title
              : 'No transactions'}
          </p>
        </div>
      </div>

      {showForm && (
        <div className="panel transaction-form-panel">
          <div className="panel-header">
            <h2>
              {editingId !== null
                ? 'Edit Transaction'
                : 'Add Transaction'}
            </h2>

            <button
              type="button"
              className="icon-button"
              onClick={resetForm}
              aria-label="Close form"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <div className="form-group">
                <label htmlFor="transaction-description">
                  Description
                </label>
                <input
                  id="transaction-description"
                  type="text"
                  value={form.title}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      title: event.target.value
                    })
                  }
                  placeholder="e.g. Grocery shopping"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="transaction-category">
                  Category
                </label>
                <select
                  id="transaction-category"
                  value={form.category}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      category: event.target.value
                    })
                  }
                  required
                >
                  <option value="">Select Category</option>
                  {categories
                    .filter(
                      (category) =>
                        category.type === 'both' ||
                        category.type === form.type
                    )
                    .map((category) => (
                      <option
                        key={category.id}
                        value={category.name}
                      >
                        {category.name}
                      </option>
                    ))}
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="transaction-date">
                  Date
                </label>
                <input
                  id="transaction-date"
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      date: event.target.value
                    })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="transaction-amount">
                  Amount (₹)
                </label>
                <input
                  id="transaction-amount"
                  type="number"
                  min="0.01"
                  step="0.01"
                  value={form.amount}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      amount: event.target.value
                    })
                  }
                  placeholder="Enter amount"
                  required
                />
              </div>

              <div className="form-group">
                <label htmlFor="transaction-type">
                  Type
                </label>
                <select
                  id="transaction-type"
                  value={form.type}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      type: event.target.value,
                      category: ''
                    })
                  }
                >
                  <option value="expense">Expense</option>
                  <option value="income">Income</option>
                </select>
              </div>
            </div>

            <div className="form-actions">
              <button
                type="button"
                className="secondary-button"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="primary-button"
              >
                {editingId !== null
                  ? 'Save Changes'
                  : 'Add Transaction'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="transaction-controls">
        <div className="search-box">
          <Search size={18} />
          <input
            placeholder="Search transactions..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        >
          <option value="all">All Transactions</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(event) =>
            setCategoryFilter(event.target.value)
          }
        >
          <option value="all">All Categories</option>
          {categories.map((category) => (
            <option
              key={category.id}
              value={category.name}
            >
              {category.name}
            </option>
          ))}
        </select>

        <select
          value={sortBy}
          onChange={(event) => setSortBy(event.target.value)}
        >
          <option value="newest">Newest First</option>
          <option value="oldest">Oldest First</option>
          <option value="amount-high">Highest Amount</option>
          <option value="amount-low">Lowest Amount</option>
          <option value="title">Alphabetical</option>
        </select>

        <input
          type="date"
          aria-label="Start date"
          value={startDate}
          onChange={(event) => setStartDate(event.target.value)}
        />

        <input
          type="date"
          aria-label="End date"
          value={endDate}
          onChange={(event) => setEndDate(event.target.value)}
        />

        <input
          type="number"
          min="0"
          placeholder="Min amount"
          aria-label="Minimum amount"
          value={minAmount}
          onChange={(event) => setMinAmount(event.target.value)}
        />

        <input
          type="number"
          min="0"
          placeholder="Max amount"
          aria-label="Maximum amount"
          value={maxAmount}
          onChange={(event) => setMaxAmount(event.target.value)}
        />
      </div>

      <div className="transaction-actions">
        <button
          type="button"
          className="export-button"
          onClick={resetFilters}
        >
          Reset Filters
        </button>

        {selectedTransactions.length > 0 && (
          <button
            type="button"
            className="delete-action"
            onClick={deleteSelectedTransactions}
          >
            <Trash2 size={16} />
            Delete Selected ({selectedTransactions.length})
          </button>
        )}
      </div>

      <div className="panel transaction-table-panel">
        <div className="panel-header">
          <h2>All Transactions</h2>
          <span className="transaction-count">
            {filteredTransactions.length} transactions
          </span>
        </div>

        <div className="table-wrapper">
          <table className="transaction-table">
            <thead>
              <tr>
                <th>
                  <input
                    type="checkbox"
                    aria-label="Select all visible transactions"
                    checked={allVisibleSelected}
                    onChange={toggleSelectAll}
                  />
                </th>
                <th>Description</th>
                <th>Category</th>
                <th>Date</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredTransactions.length === 0 ? (
                <tr>
                  <td colSpan="6" className="empty-state">
                    No transactions found.
                  </td>
                </tr>
              ) : (
                filteredTransactions.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`Select ${item.title}`}
                        checked={selectedTransactions.includes(item.id)}
                        onChange={() =>
                          toggleTransactionSelection(item.id)
                        }
                      />
                    </td>

                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td>{item.date}</td>

                    <td
                      className={
                        item.type === 'income'
                          ? 'income-text'
                          : 'expense-text'
                      }
                    >
                      {item.type === 'income' ? '+' : '-'}
                      ₹{Number(item.amount).toLocaleString('en-IN')}
                    </td>

                    <td>
                      <div className="table-actions">
                        <button
                          type="button"
                          className="icon-button"
                          onClick={() => handleEdit(item)}
                          aria-label="Edit transaction"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          type="button"
                          className="icon-button delete-action"
                          onClick={() => deleteTransaction(item.id)}
                          aria-label="Delete transaction"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default Transactions;
