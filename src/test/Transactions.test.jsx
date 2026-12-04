
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Transactions from '../pages/Transactions';

const sampleTransactions = [
  {
    id: 1,
    title: 'Grocery Shopping',
    category: 'Food',
    amount: 1200,
    type: 'expense',
    date: '2026-12-01'
  },
  {
    id: 2,
    title: 'Monthly Salary',
    category: 'Income',
    amount: 25000,
    type: 'income',
    date: '2026-12-02'
  },
  {
    id: 3,
    title: 'Movie Tickets',
    category: 'Entertainment',
    amount: 500,
    type: 'expense',
    date: '2026-12-03'
  }
];

function renderTransactions() {
  const setTransactions = vi.fn();

  render(
    <Transactions
      transactions={sampleTransactions}
      setTransactions={setTransactions}
    />
  );

  return setTransactions;
}

function getTransactionTable() {
  return within(screen.getByRole('table'));
}

describe('Transactions Page', () => {
  test('displays all transactions', () => {
    renderTransactions();

    const table = getTransactionTable();

    expect(table.getByText('Grocery Shopping')).toBeInTheDocument();
    expect(table.getByText('Monthly Salary')).toBeInTheDocument();
    expect(table.getByText('Movie Tickets')).toBeInTheDocument();
  });

  test('searches transactions by description', async () => {
    const user = userEvent.setup();
    renderTransactions();

    await user.type(
      screen.getByPlaceholderText('Search transactions...'),
      'Grocery'
    );

    const table = getTransactionTable();

    expect(table.getByText('Grocery Shopping')).toBeInTheDocument();
    expect(table.queryByText('Monthly Salary')).not.toBeInTheDocument();
  });

  test('searches transactions by category', async () => {
    const user = userEvent.setup();
    renderTransactions();

    await user.type(
      screen.getByPlaceholderText('Search transactions...'),
      'Entertainment'
    );

    const table = getTransactionTable();

    expect(table.getByText('Movie Tickets')).toBeInTheDocument();
    expect(table.queryByText('Grocery Shopping')).not.toBeInTheDocument();
  });

  test('filters income transactions', async () => {
    const user = userEvent.setup();
    renderTransactions();

    await user.selectOptions(
      screen.getByDisplayValue('All Transactions'),
      'income'
    );

    const table = getTransactionTable();

    expect(table.getByText('Monthly Salary')).toBeInTheDocument();
    expect(table.queryByText('Grocery Shopping')).not.toBeInTheDocument();
    expect(table.queryByText('Movie Tickets')).not.toBeInTheDocument();
  });

  test('filters expense transactions', async () => {
    const user = userEvent.setup();
    renderTransactions();

    await user.selectOptions(
      screen.getByDisplayValue('All Transactions'),
      'expense'
    );

    const table = getTransactionTable();

    expect(table.getByText('Grocery Shopping')).toBeInTheDocument();
    expect(table.getByText('Movie Tickets')).toBeInTheDocument();
    expect(table.queryByText('Monthly Salary')).not.toBeInTheDocument();
  });

  test('calls setTransactions when adding a transaction', async () => {
    const user = userEvent.setup();
    const setTransactions = renderTransactions();

    await user.click(
      screen.getByRole('button', { name: /add transaction/i })
    );

    await user.type(
      screen.getByPlaceholderText('e.g. Grocery shopping'),
      'Electricity Bill'
    );

    await user.selectOptions(
      screen.getByLabelText('Category'),
      'Utilities'
    );

    await user.type(
      screen.getByLabelText('Date'),
      '2026-12-04'
    );

    await user.type(
      screen.getByPlaceholderText('Enter amount'),
      '1800'
    );

    const addButtons = screen.getAllByRole('button', {
      name: 'Add Transaction'
    });

    await user.click(addButtons[1]);

    expect(setTransactions).toHaveBeenCalled();

    const updater = setTransactions.mock.calls[0][0];
    const updated = updater(sampleTransactions);

    expect(updated).toHaveLength(4);
    expect(updated[0].title).toBe('Electricity Bill');
    expect(updated[0].category).toBe('Utilities');
    expect(updated[0].date).toBe('2026-12-04');
    expect(updated[0].amount).toBe(1800);
    expect(updated[0].type).toBe('expense');
  });

  test('calls setTransactions when editing a transaction', async () => {
    const user = userEvent.setup();
    const setTransactions = renderTransactions();

    const table = getTransactionTable();
    const groceryRow = table.getByText('Grocery Shopping').closest('tr');

    await user.click(
      within(groceryRow).getByRole('button', { name: 'Edit transaction' })
    );

    const descriptionInput = screen.getByPlaceholderText('e.g. Grocery shopping');

    await user.clear(descriptionInput);
    await user.type(descriptionInput, 'Weekly Groceries');

    await user.clear(screen.getByPlaceholderText('Enter amount'));
    await user.type(screen.getByPlaceholderText('Enter amount'), '1500');

    await user.click(
      screen.getByRole('button', { name: /save changes/i })
    );

    expect(setTransactions).toHaveBeenCalled();

    const updater = setTransactions.mock.calls[0][0];
    const updated = updater(sampleTransactions);

    expect(updated[0].title).toBe('Weekly Groceries');
    expect(updated[0].amount).toBe(1500);
    expect(updated[0].id).toBe(1);
  });

  test('deletes a transaction after confirmation', async () => {
    const user = userEvent.setup();
    const setTransactions = renderTransactions();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const table = getTransactionTable();
    const groceryRow = table.getByText('Grocery Shopping').closest('tr');

    await user.click(
      within(groceryRow).getByRole('button', { name: 'Delete transaction' })
    );

    expect(window.confirm).toHaveBeenCalled();

    const updater = setTransactions.mock.calls[0][0];
    const updated = updater(sampleTransactions);

    expect(updated).toHaveLength(2);
    expect(updated.some((item) => item.id === 1)).toBe(false);

    vi.restoreAllMocks();
  });

  test('does not delete a transaction when confirmation is cancelled', async () => {
    const user = userEvent.setup();
    const setTransactions = renderTransactions();

    vi.spyOn(window, 'confirm').mockReturnValue(false);

    const table = getTransactionTable();
    const groceryRow = table.getByText('Grocery Shopping').closest('tr');

    await user.click(
      within(groceryRow).getByRole('button', { name: 'Delete transaction' })
    );

    expect(setTransactions).not.toHaveBeenCalled();

    vi.restoreAllMocks();
  });

  test('shows an empty message when no transactions match', async () => {
    const user = userEvent.setup();
    renderTransactions();

    await user.type(
      screen.getByPlaceholderText('Search transactions...'),
      'SomethingThatDoesNotExist'
    );

    expect(screen.getByText('No transactions found.')).toBeInTheDocument();
  });


  test('displays the total number of matching transactions', () => {
    renderTransactions();

    const summary = document.querySelector('.transaction-summary-grid');

    expect(within(summary).getByText('Total Transactions')).toBeInTheDocument();
    expect(within(summary).getByText('3')).toBeInTheDocument();
    expect(within(summary).getByText('Matching transactions')).toBeInTheDocument();
  });

    test('calculates total income correctly', () => {
    renderTransactions();

    const summary = document.querySelector('.transaction-summary-grid');
    const incomeCard = summary.querySelectorAll('.summary-card')[1];

    expect(within(incomeCard).getByText('Total Income')).toBeInTheDocument();
    expect(within(incomeCard).getByText('₹25,000.00')).toBeInTheDocument();
  });

  test('calculates total expenses correctly', () => {
    renderTransactions();

    const summary = document.querySelector('.transaction-summary-grid');

    expect(within(summary).getByText('Total Expenses')).toBeInTheDocument();
    expect(within(summary).getByText('₹1,700.00')).toBeInTheDocument();
  });

  test('calculates average transaction amount correctly', () => {
    renderTransactions();

    const summary = document.querySelector('.transaction-summary-grid');

    expect(within(summary).getByText('Average Transaction')).toBeInTheDocument();
    expect(within(summary).getByText('₹8,900.00')).toBeInTheDocument();
  });

    test('displays the highest transaction correctly', () => {
    renderTransactions();

    const summary = document.querySelector('.transaction-summary-grid');
    const highestCard = summary.querySelectorAll('.summary-card')[4];

    expect(within(highestCard).getByText('Highest Transaction')).toBeInTheDocument();
    expect(within(highestCard).getByText('₹25,000.00')).toBeInTheDocument();
    expect(within(highestCard).getByText('Monthly Salary')).toBeInTheDocument();
  });

  test('displays the lowest transaction correctly', () => {
    renderTransactions();

    const summary = document.querySelector('.transaction-summary-grid');

    expect(within(summary).getByText('Lowest Transaction')).toBeInTheDocument();
    expect(within(summary).getByText('₹500.00')).toBeInTheDocument();
    expect(within(summary).getByText('Movie Tickets')).toBeInTheDocument();
  });

});
