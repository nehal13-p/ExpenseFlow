
import { render, screen } from '@testing-library/react';
import Analytics from '../pages/Analytics';

const sampleTransactions = [
  {
    id: 1,
    title: 'Monthly Salary',
    category: 'Salary',
    amount: 30000,
    type: 'income',
    date: '2026-01-05'
  },
  {
    id: 2,
    title: 'Groceries',
    category: 'Food',
    amount: 3000,
    type: 'expense',
    date: '2026-01-10'
  },
  {
    id: 3,
    title: 'Freelance Work',
    category: 'Freelance',
    amount: 5000,
    type: 'income',
    date: '2026-02-05'
  },
  {
    id: 4,
    title: 'Shopping',
    category: 'Shopping',
    amount: 2000,
    type: 'expense',
    date: '2026-02-12'
  },
  {
    id: 5,
    title: 'Restaurant',
    category: 'Food',
    amount: 1000,
    type: 'expense',
    date: '2026-02-15'
  }
];

function renderAnalytics(transactions = sampleTransactions) {
  return render(<Analytics transactions={transactions} />);
}

describe('Analytics Page', () => {
  test('renders the Analytics page heading', () => {
    renderAnalytics();

    expect(
      screen.getByRole('heading', { name: 'Analytics' })
    ).toBeInTheDocument();
  });

  test('displays total income correctly', () => {
    renderAnalytics();

    expect(screen.getByText('₹35,000')).toBeInTheDocument();
  });

  test('displays total expenses correctly', () => {
    renderAnalytics();

    expect(screen.getByText('₹6,000')).toBeInTheDocument();
  });

  test('calculates the net balance correctly', () => {
    renderAnalytics();

    expect(screen.getByText('₹29,000')).toBeInTheDocument();
  });

  test('renders the monthly income versus expenses section', () => {
  renderAnalytics();

  expect(
    screen.getByRole('heading', {
      name: 'Monthly Income vs Expenses'
    })
  ).toBeInTheDocument();

  expect(
    screen.getByText('Compare your income and spending.')
  ).toBeInTheDocument();
});

  test('renders the expense breakdown section', () => {
    renderAnalytics();

    expect(
      screen.getByRole('heading', { name: 'Expense Breakdown' })
    ).toBeInTheDocument();
  });

  test('groups expenses by category correctly', () => {
    renderAnalytics();

    expect(screen.getByText('Food')).toBeInTheDocument();
    expect(screen.getByText('Shopping')).toBeInTheDocument();

    expect(screen.getByText('₹4,000')).toBeInTheDocument();
    expect(screen.getByText('₹2,000')).toBeInTheDocument();
  });

  test('sorts categories by highest spending first', () => {
    renderAnalytics();

    const categoryNames = screen
      .getAllByText(/^(Food|Shopping)$/)
      .map((element) => element.textContent);

    expect(categoryNames).toEqual(['Food', 'Shopping']);
  });

  test('shows empty messages when no transactions exist', () => {
    renderAnalytics([]);

    expect(
      screen.getByText('No transaction data available.')
    ).toBeInTheDocument();

    expect(
      screen.getByText('No expense data available.')
    ).toBeInTheDocument();

    expect(
      screen.getByText('No expenses recorded yet.')
    ).toBeInTheDocument();
  });

  test('calculates analytics when only income transactions exist', () => {
  const incomeOnly = [
    {
      id: 1,
      title: 'Salary',
      category: 'Salary',
      amount: 25000,
      type: 'income',
      date: '2026-03-01'
    }
  ];

  renderAnalytics(incomeOnly);

  expect(screen.getAllByText('₹25,000')).toHaveLength(2);
  expect(screen.getByText('₹0')).toBeInTheDocument();

  expect(
    screen.getByText('No expense data available.')
  ).toBeInTheDocument();

  expect(
    screen.getByText('No expenses recorded yet.')
  ).toBeInTheDocument();
});
});
