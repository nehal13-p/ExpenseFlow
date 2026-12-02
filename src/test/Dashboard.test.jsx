import { render, screen } from '@testing-library/react';
import Dashboard from '../pages/Dashboard';

const sampleTransactions = [
  {
    id: 1,
    title: 'Monthly Salary',
    category: 'Income',
    amount: 5000,
    type: 'income',
    date: '2026-12-01'
  },
  {
    id: 2,
    title: 'Old Shopping',
    category: 'Shopping',
    amount: 500,
    type: 'expense',
    date: '2026-11-20'
  },
  {
    id: 3,
    title: 'Latest Expense',
    category: 'Food',
    amount: 1000,
    type: 'expense',
    date: '2026-12-02'
  }
];

const sampleBudgets = [
  { id: 1, category: 'Food', limit: 5000 },
  { id: 2, category: 'Shopping', limit: 3000 }
];

describe('Dashboard', () => {
  test('displays the correct income, expenses and balance', () => {
    render(
      <Dashboard
        transactions={sampleTransactions}
        budgets={sampleBudgets}
      />
    );

    expect(screen.getByText('₹5,000')).toBeInTheDocument();
    expect(screen.getAllByText('₹1,500')).toHaveLength(2);
    expect(screen.getByText('₹3,500')).toBeInTheDocument();
  });

  test('displays the six most recent transactions in date order', () => {
    render(
      <Dashboard
        transactions={sampleTransactions}
        budgets={sampleBudgets}
      />
    );

    const latest = screen.getByText('Latest Expense');
    const oldest = screen.getByText('Old Shopping');

    expect(
      latest.compareDocumentPosition(oldest) &
      Node.DOCUMENT_POSITION_FOLLOWING
    ).toBeTruthy();
  });

  test('calculates the total monthly budget', () => {
    render(
      <Dashboard
        transactions={sampleTransactions}
        budgets={sampleBudgets}
      />
    );

    expect(screen.getByText('of ₹8,000')).toBeInTheDocument();
    expect(screen.getByText('₹6,500 remaining')).toBeInTheDocument();
  });
});