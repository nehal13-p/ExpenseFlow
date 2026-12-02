
import { useState } from 'react';
import { Plus, Pencil, Trash2, Wallet } from 'lucide-react';

function Budgets({ budgets, setBudgets, transactions }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    category: 'Food',
    limit: ''
  });

  const categories = [
    'Food',
    'Shopping',
    'Transport',
    'Utilities',
    'Entertainment',
    'Health',
    'Education',
    'Other'
  ];

  function getSpent(category) {
    return transactions
      .filter(
        (item) =>
          item.type === 'expense' &&
          item.category.toLowerCase() === category.toLowerCase()
      )
      .reduce((sum, item) => sum + item.amount, 0);
  }

  function openAddForm() {
    setEditingId(null);
    setForm({ category: 'Food', limit: '' });
    setShowForm(true);
  }

  function openEditForm(budget) {
    setEditingId(budget.id);
    setForm({
      category: budget.category,
      limit: String(budget.limit)
    });
    setShowForm(true);
  }

  function handleSubmit(event) {
    event.preventDefault();

    const limit = Number(form.limit);

    if (!Number.isFinite(limit) || limit <= 0) {
      alert('Enter a valid budget amount.');
      return;
    }

    const duplicate = budgets.some(
      (budget) =>
        budget.category.toLowerCase() === form.category.toLowerCase() &&
        budget.id !== editingId
    );

    if (duplicate) {
      alert('A budget for this category already exists.');
      return;
    }

    if (editingId !== null) {
      setBudgets((current) =>
        current.map((budget) =>
          budget.id === editingId
            ? { ...budget, ...form, limit }
            : budget
        )
      );
    } else {
      setBudgets((current) => [
        ...current,
        {
          id: Date.now(),
          ...form,
          limit
        }
      ]);
    }

    setShowForm(false);
    setEditingId(null);
  }

  function deleteBudget(id) {
    if (window.confirm('Delete this budget?')) {
      setBudgets((current) =>
        current.filter((budget) => budget.id !== id)
      );
    }
  }

  const totalBudget = budgets.reduce(
    (sum, budget) => sum + budget.limit,
    0
  );

  const totalSpent = budgets.reduce(
    (sum, budget) => sum + getSpent(budget.category),
    0
  );

  return (
    <div className="budgets-page">
      <div className="transactions-heading">
        <div>
          <h1>Budget Management</h1>
          <p>Plan your spending and stay within your limits.</p>
        </div>

        <button className="add-button" onClick={openAddForm}>
          <Plus size={18} />
          Create Budget
        </button>
      </div>

      <section className="summary-grid">
        <div className="summary-card">
          <div className="card-top">
            <span>Total Budget</span>
            <Wallet size={20} />
          </div>
          <h2>₹{totalBudget.toLocaleString('en-IN')}</h2>
        </div>

        <div className="summary-card">
          <div className="card-top">
            <span>Total Spent</span>
          </div>
          <h2>₹{totalSpent.toLocaleString('en-IN')}</h2>
        </div>

        <div className="summary-card">
          <div className="card-top">
            <span>Remaining</span>
          </div>
          <h2 className={totalBudget - totalSpent < 0 ? 'expense-color' : 'income-color'}>
            ₹{(totalBudget - totalSpent).toLocaleString('en-IN')}
          </h2>
        </div>
      </section>

      <div className="budget-grid">
        {budgets.map((budget) => {
          const spent = getSpent(budget.category);
          const percentage = (spent / budget.limit) * 100;
          const remaining = budget.limit - spent;
          const exceeded = percentage > 100;

          return (
            <div className="panel budget-card" key={budget.id}>
              <div className="budget-card-header">
                <div>
                  <h3>{budget.category}</h3>
                  <p>Monthly spending limit</p>
                </div>

                <div className="table-actions">
                  <button
                    className="action-button"
                    onClick={() => openEditForm(budget)}
                    aria-label="Edit budget"
                  >
                    <Pencil size={16} />
                  </button>

                  <button
                    className="action-button delete-action"
                    onClick={() => deleteBudget(budget.id)}
                    aria-label="Delete budget"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>

              <div className="budget-card-amount">
                <h2>₹{spent.toLocaleString('en-IN')}</h2>
                <span>of ₹{budget.limit.toLocaleString('en-IN')}</span>
              </div>

              <div className="progress-track">
                <div
                  className={`progress-fill ${exceeded ? 'over-budget' : ''}`}
                  style={{ width: `${Math.min(percentage, 100)}%` }}
                />
              </div>

              <p className={`budget-status ${exceeded ? 'expense-color' : 'income-color'}`}>
                {exceeded
                  ? `Over budget by ₹${Math.abs(remaining).toLocaleString('en-IN')}`
                  : `₹${remaining.toLocaleString('en-IN')} remaining`}
              </p>
            </div>
          );
        })}

        {budgets.length === 0 && (
          <div className="panel empty-message">
            No budgets created yet. Create your first budget!
          </div>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay">
          <div className="transaction-modal">
            <div className="modal-heading">
              <h2>{editingId !== null ? 'Edit Budget' : 'Create Budget'}</h2>

              <button
                className="action-button"
                onClick={() => setShowForm(false)}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Category</label>

              <select
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
              >
                {categories.map((category) => (
                  <option value={category} key={category}>
                    {category}
                  </option>
                ))}
              </select>

              <label>Monthly Limit (₹)</label>

              <input
                type="number"
                min="0.01"
                step="0.01"
                value={form.limit}
                onChange={(event) =>
                  setForm({ ...form, limit: event.target.value })
                }
                placeholder="Enter budget limit"
                required
              />

              <button className="add-button submit-button" type="submit">
                {editingId !== null ? 'Save Changes' : 'Create Budget'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Budgets;
