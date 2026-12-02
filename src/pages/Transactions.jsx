
import { useRef, useState } from 'react';
import {
  Plus,
  Search,
  Trash2,
  Pencil,
  X,
  Download,
  Upload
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
    { id: 4, name: 'Shopping', type: 'expense' },
    { id: 5, name: 'Salary', type: 'income' },
    { id: 6, name: 'Freelance', type: 'income' },
    { id: 7, name: 'Other', type: 'both' }
  ]
}) {
  const fileInputRef = useRef(null);

  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    title: '',
    category: '',
    date: new Date().toISOString().slice(0, 10),
    amount: '',
    type: 'expense'
  });

  const availableCategories = categories.filter(
    (category) =>
      category.type === form.type || category.type === 'both'
  );

  const filteredTransactions = transactions.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(search.toLowerCase()) ||
      item.category.toLowerCase().includes(search.toLowerCase());

    const matchesFilter =
      filter === 'all' || item.type === filter;

    return matchesSearch && matchesFilter;
  });

  function openAddForm() {
    const firstExpenseCategory = categories.find(
      (category) =>
        category.type === 'expense' || category.type === 'both'
    );

    setEditingId(null);
    setForm({
      title: '',
      category: firstExpenseCategory?.name || '',
      date: new Date().toISOString().slice(0, 10),
      amount: '',
      type: 'expense'
    });
    setShowForm(true);
  }

  function openEditForm(item) {
    setEditingId(item.id);
    setForm({
      title: item.title,
      category: item.category,
      date: item.date,
      amount: String(item.amount),
      type: item.type
    });
    setShowForm(true);
  }

  function handleTypeChange(newType) {
    const firstAvailableCategory = categories.find(
      (category) =>
        category.type === newType || category.type === 'both'
    );

    setForm((current) => ({
      ...current,
      type: newType,
      category: firstAvailableCategory?.name || ''
    }));
  }

  function handleSubmit(event) {
    event.preventDefault();

    const amount = Number(form.amount);

    if (
      !form.title.trim() ||
      !form.category.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0
    ) {
      alert('Please enter valid transaction details.');
      return;
    }

    const validCategory = categories.some(
      (category) =>
        category.name === form.category &&
        (category.type === form.type || category.type === 'both')
    );

    if (!validCategory) {
      alert('Please select a valid category.');
      return;
    }

    if (editingId !== null) {
      setTransactions((current) =>
        current.map((item) =>
          item.id === editingId
            ? { ...item, ...form, amount }
            : item
        )
      );
    } else {
      setTransactions((current) => [
        {
          id: Date.now(),
          ...form,
          amount
        },
        ...current
      ]);
    }

    setShowForm(false);
    setEditingId(null);
  }

  function deleteTransaction(id) {
    const confirmed = window.confirm(
      'Are you sure you want to delete this transaction?'
    );

    if (confirmed) {
      setTransactions((current) =>
        current.filter((item) => item.id !== id)
      );
    }
  }

  function handleImportCSV(event) {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.name.toLowerCase().endsWith('.csv')) {
      alert('Please select a CSV file.');
      event.target.value = '';
      return;
    }

    const reader = new FileReader();

    reader.onload = (loadEvent) => {
      try {
        const importedTransactions = parseTransactionsCSV(
          loadEvent.target.result
        );

        if (importedTransactions.length === 0) {
          alert('The CSV file contains no transactions.');
          return;
        }

        setTransactions((current) => {
          const getTransactionKey = (item) =>
            JSON.stringify([
              item.title.trim().toLowerCase(),
              item.category.trim().toLowerCase(),
              item.date,
              Number(item.amount),
              item.type
            ]);

          const existingKeys = new Set(
            current.map(getTransactionKey)
          );

          let nextId =
            Math.max(0, ...current.map((item) => Number(item.id))) + 1;

          const newTransactions = importedTransactions
            .filter((item) => {
              const key = getTransactionKey(item);

              if (existingKeys.has(key)) {
                return false;
              }

              existingKeys.add(key);
              return true;
            })
            .map((item) => ({
              ...item,
              id: nextId++
            }));

          return [...newTransactions, ...current];
        });

        alert('CSV import completed. Existing duplicate transactions were skipped.');
      } catch (error) {
        alert(error.message || 'Unable to import the CSV file.');
      } finally {
        event.target.value = '';
      }
    };

    reader.onerror = () => {
      alert('Unable to read the selected file.');
      event.target.value = '';
    };

    reader.readAsText(file);
  }

  return (
    <div className="transactions-page">

      <div className="transactions-heading">
        <div>
          <h1>Transactions</h1>
          <p>Manage your income and expenses.</p>
        </div>

        <div className="transaction-heading-actions">
          <input
            type="file"
            accept=".csv,text/csv"
            ref={fileInputRef}
            onChange={handleImportCSV}
            style={{ display: 'none' }}
          />

          <button
            className="export-button"
            onClick={() => fileInputRef.current?.click()}
          >
            <Upload size={18} />
            Import CSV
          </button>

          <button
            className="export-button"
            onClick={() => downloadTransactionsCSV(transactions)}
            disabled={transactions.length === 0}
          >
            <Download size={18} />
            Export CSV
          </button>

          <button className="add-button" onClick={openAddForm}>
            <Plus size={18} />
            Add Transaction
          </button>
        </div>
      </div>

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
      </div>

      <div className="panel transaction-table-panel">
        {filteredTransactions.length === 0 ? (
          <p className="empty-message">No transactions found.</p>
        ) : (
          <div className="table-wrapper">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Description</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Amount</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredTransactions.map((item) => (
                  <tr key={item.id}>
                    <td>{item.title}</td>
                    <td>{item.category}</td>
                    <td>{item.date}</td>
                    <td className={
                      item.type === 'income'
                        ? 'income-color'
                        : 'expense-color'
                    }>
                      {item.type === 'income' ? '+' : '-'}
                      ₹{item.amount.toLocaleString('en-IN')}
                    </td>
                    <td>
                      <div className="table-actions">
                        <button
                          className="action-button"
                          onClick={() => openEditForm(item)}
                          aria-label="Edit transaction"
                        >
                          <Pencil size={16} />
                        </button>

                        <button
                          className="action-button delete-action"
                          onClick={() => deleteTransaction(item.id)}
                          aria-label="Delete transaction"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="transaction-modal">
            <div className="modal-heading">
              <h2>
                {editingId !== null ? 'Edit Transaction' : 'Add Transaction'}
              </h2>

              <button
                className="action-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                <X size={20} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label htmlFor="transaction-title">Description</label>
              <input
                id="transaction-title"
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                placeholder="e.g. Grocery shopping"
                required
              />

              <label htmlFor="transaction-category">Category</label>
              <select
                id="transaction-category"
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
                required
                disabled={availableCategories.length === 0}
              >
                <option value="" disabled>
                  Select a category
                </option>

                {availableCategories.map((category) => (
                  <option key={category.id} value={category.name}>
                    {category.name}
                  </option>
                ))}
              </select>

              {availableCategories.length === 0 && (
                <p className="form-error">
                  No categories available. Add one in Category Management.
                </p>
              )}

              <label htmlFor="transaction-amount">Amount (₹)</label>
              <input
                id="transaction-amount"
                type="number"
                min="0.01"
                step="0.01"
                value={form.amount}
                onChange={(event) =>
                  setForm({ ...form, amount: event.target.value })
                }
                placeholder="Enter amount"
                required
              />

              <label htmlFor="transaction-date">Date</label>
              <input
                id="transaction-date"
                type="date"
                value={form.date}
                onChange={(event) =>
                  setForm({ ...form, date: event.target.value })
                }
                required
              />

              <label htmlFor="transaction-type">Transaction Type</label>
              <select
                id="transaction-type"
                value={form.type}
                onChange={(event) => handleTypeChange(event.target.value)}
              >
                <option value="expense">Expense</option>
                <option value="income">Income</option>
              </select>

              <button
                className="add-button submit-button"
                type="submit"
                disabled={availableCategories.length === 0}
              >
                {editingId !== null ? 'Save Changes' : 'Add Transaction'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Transactions;
