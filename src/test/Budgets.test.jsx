
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Budgets from '../pages/Budgets';

const sampleBudgets = [
  { id: 1, category: 'Food', limit: 5000 },
  { id: 2, category: 'Shopping', limit: 3000 }
];

const sampleTransactions = [
  {
    id: 1,
    title: 'Groceries',
    category: 'Food',
    amount: 1200,
    type: 'expense',
    date: '2026-12-01'
  },
  {
    id: 2,
    title: 'Restaurant',
    category: 'Food',
    amount: 800,
    type: 'expense',
    date: '2026-12-02'
  },
  {
    id: 3,
    title: 'Shopping',
    category: 'Shopping',
    amount: 1000,
    type: 'expense',
    date: '2026-12-03'
  },
  {
    id: 4,
    title: 'Salary',
    category: 'Income',
    amount: 25000,
    type: 'income',
    date: '2026-12-04'
  }
];

function renderBudgets(
  budgets = sampleBudgets,
  transactions = sampleTransactions
) {
  const setBudgets = vi.fn();

  render(
    <Budgets
      budgets={budgets}
      setBudgets={setBudgets}
      transactions={transactions}
    />
  );

  return setBudgets;
}

describe('Budgets Page', () => {
  test('displays all budget categories', () => {
    renderBudgets();

    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Shopping')).toBeInTheDocument();
  });

  test('calculates total budget correctly', () => {
    renderBudgets();

    expect(screen.getByText('₹8,000')).toBeInTheDocument();
  });

  test('calculates total expenses correctly', () => {
    renderBudgets();

    expect(screen.getByText('₹3,000')).toBeInTheDocument();
  });

  test('calculates remaining budget correctly', () => {
    renderBudgets();

    expect(screen.getByText('₹5,000')).toBeInTheDocument();
  });

  test('displays an over-budget warning', () => {
    const budgets = [{ id: 1, category: 'Food', limit: 1000 }];

    renderBudgets(budgets);

    expect(
      screen.getByText('Over budget by ₹1,000')
    ).toBeInTheDocument();
  });

  test('shows an empty message when no budgets exist', () => {
    renderBudgets([]);

    expect(
      screen.getByText(/No budgets created yet/i)
    ).toBeInTheDocument();
  });

  test('calls setBudgets when creating a budget', async () => {
    const user = userEvent.setup();
    const setBudgets = renderBudgets();

    // Open the creation form
    await user.click(
      screen.getByRole('button', { name: 'Create Budget' })
    );

    await user.selectOptions(
      screen.getByRole('combobox'),
      'Transport'
    );

    await user.type(
      screen.getByPlaceholderText('Enter budget limit'),
      '2500'
    );

    // Select the submit button inside the form
    const createForm = screen
      .getByPlaceholderText('Enter budget limit')
      .closest('form');

    await user.click(
      within(createForm).getByRole('button', {
        name: 'Create Budget'
      })
    );

    expect(setBudgets).toHaveBeenCalled();

    const updater = setBudgets.mock.calls[0][0];
    const updated = updater(sampleBudgets);

    expect(updated).toHaveLength(3);
    expect(updated[2].category).toBe('Transport');
    expect(updated[2].limit).toBe(2500);
  });

  test('calls setBudgets when editing a budget', async () => {
    const user = userEvent.setup();
    const setBudgets = renderBudgets();

    const foodCard = screen.getByText('Food').closest('.budget-card');

    await user.click(
      within(foodCard).getByRole('button', { name: 'Edit budget' })
    );

    const limitInput = screen.getByPlaceholderText('Enter budget limit');

    await user.clear(limitInput);
    await user.type(limitInput, '6000');

    await user.click(
      screen.getByRole('button', { name: 'Save Changes' })
    );

    expect(setBudgets).toHaveBeenCalled();

    const updater = setBudgets.mock.calls[0][0];
    const updated = updater(sampleBudgets);

    expect(updated[0].limit).toBe(6000);
    expect(updated[0].category).toBe('Food');
  });

  test('deletes a budget after confirmation', async () => {
    const user = userEvent.setup();
    const setBudgets = renderBudgets();

    vi.spyOn(window, 'confirm').mockReturnValue(true);

    const foodCard = screen.getByText('Food').closest('.budget-card');

    await user.click(
      within(foodCard).getByRole('button', { name: 'Delete budget' })
    );

    expect(setBudgets).toHaveBeenCalled();

    const updater = setBudgets.mock.calls[0][0];
    const updated = updater(sampleBudgets);

    expect(updated).toHaveLength(1);
    expect(updated[0].category).toBe('Shopping');

    vi.restoreAllMocks();
  });

  test('does not create a duplicate category budget', async () => {
    const user = userEvent.setup();
    const setBudgets = renderBudgets();

    vi.spyOn(window, 'alert').mockImplementation(() => {});

    // Open the creation form first
    await user.click(
      screen.getByRole('button', { name: 'Create Budget' })
    );

    // Food is already selected
    await user.type(
      screen.getByPlaceholderText('Enter budget limit'),
      '2000'
    );

    const duplicateForm = screen
      .getByPlaceholderText('Enter budget limit')
      .closest('form');

    await user.click(
      within(duplicateForm).getByRole('button', {
        name: 'Create Budget'
      })
    );

    expect(window.alert).toHaveBeenCalledWith(
      'A budget for this category already exists.'
    );

    expect(setBudgets).not.toHaveBeenCalled();

    vi.restoreAllMocks();
  });
});
