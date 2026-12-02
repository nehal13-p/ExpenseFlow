
import { useState } from 'react';
import {
  Plus,
  Repeat,
  Pencil,
  Trash2,
  X,
  CalendarDays,
  Wallet
} from 'lucide-react';

const emptyPayment = {
  title: '',
  category: 'Utilities',
  amount: '',
  frequency: 'Monthly',
  nextDate: ''
};

const categories = [
  'Rent',
  'Utilities',
  'Internet',
  'Insurance',
  'Subscriptions',
  'Transport',
  'Other'
];

function Recurring({ payments, setPayments }) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyPayment);
  const [error, setError] = useState('');

  const totalPayments = payments.length;

  const totalAmount = payments.reduce(
    (sum, payment) => sum + Number(payment.amount),
    0
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const getDueStatus = (date) => {
    const dueDate = new Date(`${date}T00:00:00`);

    if (dueDate < today) return 'Overdue';
    if (dueDate.getTime() === today.getTime()) return 'Due today';
    return 'Upcoming';
  };

  const openAddModal = () => {
    setEditingId(null);
    setForm({
      ...emptyPayment,
      nextDate: new Date().toISOString().slice(0, 10)
    });
    setError('');
    setShowModal(true);
  };

  const openEditModal = (payment) => {
    setEditingId(payment.id);
    setForm({
      title: payment.title,
      category: payment.category,
      amount: String(payment.amount),
      frequency: payment.frequency,
      nextDate: payment.nextDate
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const amount = Number(form.amount);

    if (
      !form.title.trim() ||
      !Number.isFinite(amount) ||
      amount <= 0 ||
      !form.nextDate
    ) {
      setError('Please enter valid payment details.');
      return;
    }

    const paymentData = {
      ...form,
      title: form.title.trim(),
      amount
    };

    if (editingId !== null) {
      setPayments((previous) =>
        previous.map((payment) =>
          payment.id === editingId
            ? { ...payment, ...paymentData }
            : payment
        )
      );
    } else {
      setPayments((previous) => [
        ...previous,
        {
          id: Date.now(),
          ...paymentData
        }
      ]);
    }

    setShowModal(false);
    setForm(emptyPayment);
    setEditingId(null);
  };

  const deletePayment = (id) => {
    if (window.confirm('Delete this recurring payment?')) {
      setPayments((previous) =>
        previous.filter((payment) => payment.id !== id)
      );
    }
  };

  return (
    <div className="recurring-page">
      <header className="transactions-heading">
        <div>
          <h1>Recurring Payments</h1>
          <p>Keep track of your regular bills and subscriptions.</p>
        </div>

        <button className="add-button" onClick={openAddModal}>
          <Plus size={17} />
          Add Payment
        </button>
      </header>

      <section className="summary-grid">
        <div className="summary-card">
          <div className="card-top">
            Active Payments
            <span className="summary-icon blue">
              <Repeat size={20} />
            </span>
          </div>
          <h2>{totalPayments}</h2>
          <p>Your recurring payment entries</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Total Payment Amount
            <span className="summary-icon red">
              <Wallet size={20} />
            </span>
          </div>
          <h2>₹{totalAmount.toLocaleString('en-IN')}</h2>
          <p>Combined amount per billing cycle</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Overdue Payments
            <span className="summary-icon red">
              <CalendarDays size={20} />
            </span>
          </div>
          <h2>
            {payments.filter(
              (payment) => getDueStatus(payment.nextDate) === 'Overdue'
            ).length}
          </h2>
          <p>Payments past their due date</p>
        </div>
      </section>

      <section className="panel recurring-panel">
        <div className="panel-header">
          <div>
            <h3>Your Recurring Payments</h3>
            <p>Manage your regular financial commitments.</p>
          </div>
        </div>

        {payments.length === 0 ? (
          <p className="empty-message">
            No recurring payments yet. Add your first payment.
          </p>
        ) : (
          <div className="table-wrapper">
            <table className="transaction-table">
              <thead>
                <tr>
                  <th>Payment</th>
                  <th>Category</th>
                  <th>Amount</th>
                  <th>Frequency</th>
                  <th>Next Due</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {payments.map((payment) => {
                  const status = getDueStatus(payment.nextDate);

                  return (
                    <tr key={payment.id}>
                      <td><strong>{payment.title}</strong></td>
                      <td>{payment.category}</td>
                      <td>₹{Number(payment.amount).toLocaleString('en-IN')}</td>
                      <td>{payment.frequency}</td>
                      <td>{payment.nextDate}</td>
                      <td>
                        <span
                          className={`payment-status ${
                            status === 'Overdue'
                              ? 'status-overdue'
                              : status === 'Due today'
                                ? 'status-today'
                                : 'status-upcoming'
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions">
                          <button
                            className="action-button"
                            onClick={() => openEditModal(payment)}
                            aria-label={`Edit ${payment.title}`}
                          >
                            <Pencil size={15} />
                          </button>

                          <button
                            className="action-button delete-action"
                            onClick={() => deletePayment(payment.id)}
                            aria-label={`Delete ${payment.title}`}
                          >
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {showModal && (
        <div className="modal-overlay">
          <div className="transaction-modal">
            <div className="modal-heading">
              <h2>
                {editingId !== null ? 'Edit Payment' : 'Add Recurring Payment'}
              </h2>

              <button
                className="action-button"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Payment Name</label>
              <input
                type="text"
                placeholder="e.g. Monthly Internet Bill"
                value={form.title}
                onChange={(event) =>
                  setForm({ ...form, title: event.target.value })
                }
                required
              />

              <label>Category</label>
              <select
                value={form.category}
                onChange={(event) =>
                  setForm({ ...form, category: event.target.value })
                }
              >
                {categories.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>

              <label>Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 999"
                value={form.amount}
                onChange={(event) =>
                  setForm({ ...form, amount: event.target.value })
                }
                required
              />

              <label>Frequency</label>
              <select
                value={form.frequency}
                onChange={(event) =>
                  setForm({ ...form, frequency: event.target.value })
                }
              >
                <option value="Weekly">Weekly</option>
                <option value="Monthly">Monthly</option>
                <option value="Yearly">Yearly</option>
              </select>

              <label>Next Due Date</label>
              <input
                type="date"
                value={form.nextDate}
                onChange={(event) =>
                  setForm({ ...form, nextDate: event.target.value })
                }
                required
              />

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="add-button submit-button">
                {editingId !== null ? 'Save Changes' : 'Add Payment'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Recurring;
