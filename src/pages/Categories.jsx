
import { useState } from 'react';
import { Plus, Pencil, Trash2, X, Tags } from 'lucide-react';

function Categories({ categories, setCategories }) {
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [name, setName] = useState('');
  const [type, setType] = useState('expense');
  const [error, setError] = useState('');

  const resetForm = () => {
    setName('');
    setType('expense');
    setEditingId(null);
    setShowForm(false);
    setError('');
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();

    if (!trimmedName) {
      setError('Please enter a category name.');
      return;
    }

    const duplicate = categories.some(
      (category) =>
        category.name.toLowerCase() === trimmedName.toLowerCase() &&
        category.type === type &&
        category.id !== editingId
    );

    if (duplicate) {
      setError('This category already exists for this type.');
      return;
    }

    if (editingId !== null) {
      setCategories((current) =>
        current.map((category) =>
          category.id === editingId
            ? { ...category, name: trimmedName, type }
            : category
        )
      );
    } else {
      setCategories((current) => [
        ...current,
        {
          id: Date.now(),
          name: trimmedName,
          type
        }
      ]);
    }

    resetForm();
  };

  const handleEdit = (category) => {
    setEditingId(category.id);
    setName(category.name);
    setType(category.type);
    setShowForm(true);
    setError('');
  };

  const handleDelete = (id) => {
    const category = categories.find((item) => item.id === id);

    if (!category) return;

    const confirmed = window.confirm(
      `Delete the "${category.name}" category?`
    );

    if (confirmed) {
      setCategories((current) =>
        current.filter((item) => item.id !== id)
      );
    }
  };

  const expenseCategories = categories.filter(
    (category) =>
      category.type === 'expense' || category.type === 'both'
  );

  const incomeCategories = categories.filter(
    (category) =>
      category.type === 'income' || category.type === 'both'
  );

  const renderCategoryList = (items, heading) => (
    <section className="category-section">
      <h3>{heading}</h3>

      {items.length === 0 ? (
        <p className="empty-state">No categories added yet.</p>
      ) : (
        <div className="category-list">
          {items.map((category) => (
            <div className="category-item" key={category.id}>
              <span>{category.name}</span>

              <div className="category-actions">
                <button
                  type="button"
                  aria-label={`Edit ${category.name}`}
                  onClick={() => handleEdit(category)}
                >
                  <Pencil size={16} />
                </button>

                <button
                  type="button"
                  aria-label={`Delete ${category.name}`}
                  onClick={() => handleDelete(category.id)}
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Categories</h1>
          <p>Organize your income and expenses.</p>
        </div>

        <button
          className="primary-button"
          onClick={() => {
            resetForm();
            setShowForm(true);
          }}
        >
          <Plus size={18} />
          Add Category
        </button>
      </div>

      {showForm && (
        <div className="modal-overlay">
          <form className="modal-form" onSubmit={handleSubmit}>
            <div className="modal-header">
              <h2>
                {editingId !== null ? 'Edit Category' : 'Add Category'}
              </h2>

              <button type="button" onClick={resetForm} aria-label="Close">
                <X size={18} />
              </button>
            </div>

            <label htmlFor="category-name">Category Name</label>
            <input
              id="category-name"
              value={name}
              onChange={(event) => {
                setName(event.target.value);
                setError('');
              }}
              placeholder="Enter category name"
            />

            <label htmlFor="category-type">Category Type</label>
            <select
              id="category-type"
              value={type}
              onChange={(event) => setType(event.target.value)}
            >
              <option value="expense">Expense</option>
              <option value="income">Income</option>
              <option value="both">Both</option>
            </select>

            {error && <p role="alert" className="form-error">{error}</p>}

            <div className="modal-actions">
              <button type="button" onClick={resetForm}>
                Cancel
              </button>

              <button type="submit" className="primary-button">
                {editingId !== null ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="category-summary">
        <div className="summary-card">
          <Tags size={22} />
          <span>Total Categories</span>
          <strong>{categories.length}</strong>
        </div>

        <div className="summary-card">
          <span>Expense Categories</span>
          <strong>{expenseCategories.length}</strong>
        </div>

        <div className="summary-card">
          <span>Income Categories</span>
          <strong>{incomeCategories.length}</strong>
        </div>
      </div>

      <div className="category-groups">
        {renderCategoryList(expenseCategories, 'Expense Categories')}
        {renderCategoryList(incomeCategories, 'Income Categories')}
      </div>
    </div>
  );
}

export default Categories;
