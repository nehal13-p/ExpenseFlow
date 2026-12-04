
import { useState } from 'react';

import {
  createBackup,
  parseBackup
} from '../utils/backupUtils';

function SettingsPage({
  transactions,
  budgets,
  goals,
  payments,
  categories,
  setTransactions,
  setBudgets,
  setGoals,
  setPayments,
  setCategories
}) {
  const [selectedBackup, setSelectedBackup] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const collections = {
    transactions,
    budgets,
    goals,
    payments,
    categories
  };

  const exportBackup = () => {
    try {
      const backup = createBackup(collections);

      const file = new Blob(
        [JSON.stringify(backup, null, 2)],
        { type: 'application/json' }
      );

      const url = URL.createObjectURL(file);
      const link = document.createElement('a');

      link.href = url;
      link.download = `expenseflow-backup-${new Date()
        .toISOString()
        .slice(0, 10)}.json`;

      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      URL.revokeObjectURL(url);

      setError('');
      setSuccess('Your backup has been downloaded successfully.');
    } catch (backupError) {
      setError('Could not create the backup file.');
      setSuccess('');
      console.error(backupError);
    }
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];

    setSelectedBackup(null);
    setError('');
    setSuccess('');

    if (!file) {
      return;
    }

    if (!file.name.toLowerCase().endsWith('.json')) {
      setError('Please select a JSON backup file.');
      event.target.value = '';
      return;
    }

    try {
      const fileText = await file.text();
      const result = parseBackup(fileText);

      if (!result.valid) {
        setError(result.error);
        return;
      }

      setSelectedBackup(result.data);
      setSuccess('Backup validated. Review its contents before restoring.');
    } catch (fileError) {
      setError('Could not read the selected backup file.');
      console.error(fileError);
    }
  };

  const restoreBackup = () => {
    if (!selectedBackup) {
      setError('Please select and validate a backup first.');
      return;
    }

    const confirmed = window.confirm(
      'Restoring this backup will replace all current ExpenseFlow data. Continue?'
    );

    if (!confirmed) {
      return;
    }

    try {
      const data = selectedBackup.collections;

      setTransactions(data.transactions);
      setBudgets(data.budgets);
      setGoals(data.goals);
      setPayments(data.payments);
      setCategories(data.categories);

      setSelectedBackup(null);
      setError('');
      setSuccess('Your ExpenseFlow data has been restored successfully.');
    } catch (restoreError) {
      setError('Could not restore the selected backup.');
      setSuccess('');
      console.error(restoreError);
    }
  };

  const clearSelection = () => {
    setSelectedBackup(null);
    setError('');
    setSuccess('');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div>
          <h1>Settings</h1>
          <p>Manage your ExpenseFlow data and backups.</p>
        </div>
      </div>

      <section className="card">
        <h2>Data Backup</h2>
        <p>
          Download a backup containing all your transactions,
          budgets, savings goals, recurring payments and categories.
        </p>

        <button type="button" onClick={exportBackup}>
          Download Backup
        </button>
      </section>

      <section className="card">
        <h2>Restore Data</h2>
        <p>
          Select a previously downloaded ExpenseFlow JSON backup.
          Its contents will be validated before restoration.
        </p>

        <input
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
        />

        {selectedBackup && (
          <div className="backup-preview">
            <h3>Backup Preview</h3>

            <p>
              Created: {new Date(
                selectedBackup.createdAt
              ).toLocaleString()}
            </p>

            <ul>
              <li>
                Transactions: {selectedBackup.collections.transactions.length}
              </li>
              <li>
                Budgets: {selectedBackup.collections.budgets.length}
              </li>
              <li>
                Savings Goals: {selectedBackup.collections.goals.length}
              </li>
              <li>
                Recurring Payments: {selectedBackup.collections.payments.length}
              </li>
              <li>
                Categories: {selectedBackup.collections.categories.length}
              </li>
            </ul>

            <p>
              <strong>Warning:</strong> Restoring will replace your
              current data with the selected backup.
            </p>

            <button type="button" onClick={restoreBackup}>
              Restore Backup
            </button>

            <button type="button" onClick={clearSelection}>
              Cancel
            </button>
          </div>
        )}

        {error && (
          <p role="alert" className="error-message">
            {error}
          </p>
        )}

        {success && (
          <p role="status" className="success-message">
            {success}
          </p>
        )}
      </section>
    </div>
  );
}

export default SettingsPage;
