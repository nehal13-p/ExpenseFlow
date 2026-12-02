
import { useState } from 'react';
import {
  Plus,
  Target,
  Pencil,
  Trash2,
  X,
  Wallet
} from 'lucide-react';

const emptyGoal = {
  name: '',
  target: '',
  saved: ''
};

function Goals({ goals, setGoals }) {
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyGoal);
  const [error, setError] = useState('');

  const totalTarget = goals.reduce(
    (sum, goal) => sum + Number(goal.target),
    0
  );

  const totalSaved = goals.reduce(
    (sum, goal) => sum + Number(goal.saved),
    0
  );

  const openAddModal = () => {
    setEditingId(null);
    setForm(emptyGoal);
    setError('');
    setShowModal(true);
  };

  const openEditModal = (goal) => {
    setEditingId(goal.id);
    setForm({
      name: goal.name,
      target: String(goal.target),
      saved: String(goal.saved)
    });
    setError('');
    setShowModal(true);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const target = Number(form.target);
    const saved = Number(form.saved);

    if (!form.name.trim() || !Number.isFinite(target) || !Number.isFinite(saved)) {
      setError('Please enter valid goal details.');
      return;
    }

    if (target <= 0 || saved < 0 || saved > target) {
      setError('Target must be positive, and saved amount must be between zero and the target.');
      return;
    }

    if (editingId !== null) {
      setGoals((previous) =>
        previous.map((goal) =>
          goal.id === editingId
            ? { ...goal, name: form.name.trim(), target, saved }
            : goal
        )
      );
    } else {
      setGoals((previous) => [
        ...previous,
        {
          id: Date.now(),
          name: form.name.trim(),
          target,
          saved
        }
      ]);
    }

    setShowModal(false);
    setForm(emptyGoal);
    setEditingId(null);
  };

  const deleteGoal = (id) => {
    if (window.confirm('Are you sure you want to delete this goal?')) {
      setGoals((previous) => previous.filter((goal) => goal.id !== id));
    }
  };

  return (
    <div className="goals-page">
      <header className="transactions-heading">
        <div>
          <h1>Savings Goals</h1>
          <p>Set targets and track your savings journey.</p>
        </div>

        <button className="add-button" onClick={openAddModal}>
          <Plus size={17} />
          Add Goal
        </button>
      </header>

      <section className="summary-grid">
        <div className="summary-card">
          <div className="card-top">
            Total Goals
            <span className="summary-icon blue">
              <Target size={20} />
            </span>
          </div>
          <h2>{goals.length}</h2>
          <p>Your active savings goals</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Total Target
            <span className="summary-icon green">
              <Wallet size={20} />
            </span>
          </div>
          <h2>₹{totalTarget.toLocaleString('en-IN')}</h2>
          <p>Combined target amount</p>
        </div>

        <div className="summary-card">
          <div className="card-top">
            Total Saved
            <span className="summary-icon blue">
              <Target size={20} />
            </span>
          </div>
          <h2>₹{totalSaved.toLocaleString('en-IN')}</h2>
          <p>Amount saved so far</p>
        </div>
      </section>

      {goals.length === 0 ? (
        <div className="panel empty-message">
          No savings goals yet. Click "Add Goal" to create your first one.
        </div>
      ) : (
        <section className="goals-grid">
          {goals.map((goal) => {
            const progress = Math.min(
              (Number(goal.saved) / Number(goal.target)) * 100,
              100
            );

            return (
              <article className="panel goal-card" key={goal.id}>
                <div className="goal-card-header">
                  <div className="goal-icon">
                    <Target size={21} />
                  </div>

                  <div className="goal-actions">
                    <button
                      className="action-button"
                      onClick={() => openEditModal(goal)}
                      aria-label={`Edit ${goal.name}`}
                    >
                      <Pencil size={15} />
                    </button>

                    <button
                      className="action-button delete-action"
                      onClick={() => deleteGoal(goal.id)}
                      aria-label={`Delete ${goal.name}`}
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </div>

                <h3>{goal.name}</h3>

                <div className="goal-amounts">
                  <strong>
                    ₹{Number(goal.saved).toLocaleString('en-IN')}
                  </strong>
                  <span>
                    of ₹{Number(goal.target).toLocaleString('en-IN')}
                  </span>
                </div>

                <div
                  className="progress-track"
                  role="progressbar"
                  aria-valuenow={Math.round(progress)}
                  aria-valuemin="0"
                  aria-valuemax="100"
                  aria-label={`${goal.name} progress`}
                >
                  <div
                    className="progress-fill"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                <p className="goal-progress-text">
                  {progress.toFixed(1)}% completed
                </p>
              </article>
            );
          })}
        </section>
      )}

      {showModal && (
        <div className="modal-overlay">
          <div className="transaction-modal">
            <div className="modal-heading">
              <h2>{editingId !== null ? 'Edit Goal' : 'Create Savings Goal'}</h2>
              <button
                className="action-button"
                onClick={() => setShowModal(false)}
                aria-label="Close"
              >
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <label>Goal Name</label>
              <input
                type="text"
                placeholder="e.g. Buy a laptop"
                value={form.name}
                onChange={(event) =>
                  setForm({ ...form, name: event.target.value })
                }
                required
              />

              <label>Target Amount (₹)</label>
              <input
                type="number"
                min="0.01"
                step="0.01"
                placeholder="e.g. 50000"
                value={form.target}
                onChange={(event) =>
                  setForm({ ...form, target: event.target.value })
                }
                required
              />

              <label>Already Saved (₹)</label>
              <input
                type="number"
                min="0"
                step="0.01"
                placeholder="e.g. 10000"
                value={form.saved}
                onChange={(event) =>
                  setForm({ ...form, saved: event.target.value })
                }
                required
              />

              {error && <p className="form-error">{error}</p>}

              <button type="submit" className="add-button submit-button">
                {editingId !== null ? 'Save Changes' : 'Create Goal'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Goals;
