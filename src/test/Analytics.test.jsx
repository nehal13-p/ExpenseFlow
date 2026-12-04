
import { render, screen, within } from '@testing-library/react';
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

function getCategoryPanel() {
  return screen
    .getByRole('heading', { name: 'Category-wise Spending' })
    .closest('section');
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

    const categoryPanel = within(getCategoryPanel());

    expect(categoryPanel.getByText('Food')).toBeInTheDocument();
    expect(categoryPanel.getByText('Shopping')).toBeInTheDocument();

    expect(categoryPanel.getByText('₹4,000')).toBeInTheDocument();
    expect(categoryPanel.getByText('₹2,000')).toBeInTheDocument();
  });

  test('sorts categories by highest spending first', () => {
    renderAnalytics();

    const categoryPanel = within(getCategoryPanel());

    const categoryNames = categoryPanel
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

    expect(
      screen.getByText('No category spending data available.')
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
    expect(screen.getAllByText('₹0')).toHaveLength(2);

    expect(
      screen.getByText('No expense data available.')
    ).toBeInTheDocument();

    expect(
      screen.getByText('No expenses recorded yet.')
    ).toBeInTheDocument();
  });

  test('renders the Transaction Insights section', () => {
    renderAnalytics();

    expect(
      screen.getByRole('heading', { name: 'Transaction Insights' })
    ).toBeInTheDocument();
  });

  test('calculates average daily spending correctly', () => {
    renderAnalytics();

    const insightCards = document.querySelectorAll(
      '.insights-grid .insight-card'
    );

    expect(
      within(insightCards[0]).getByText('₹2,000')
    ).toBeInTheDocument();

    expect(
      within(insightCards[0]).getByText(
        'Across 3 days with expenses'
      )
    ).toBeInTheDocument();
  });

  test('identifies the highest spending category', () => {
    renderAnalytics();

    const insightCards = document.querySelectorAll(
      '.insights-grid .insight-card'
    );

    expect(
      within(insightCards[1]).getByText('Food')
    ).toBeInTheDocument();

    expect(
      within(insightCards[1]).getByText('₹4,000')
    ).toBeInTheDocument();
  });

  test('calculates month-over-month expense changes', () => {
    renderAnalytics();

    const insightCards = document.querySelectorAll(
      '.insights-grid .insight-card'
    );

    expect(
      within(insightCards[2]).getByText('0.0%')
    ).toBeInTheDocument();

    expect(
      within(insightCards[2]).getByText(
        'No change from previous month'
      )
    ).toBeInTheDocument();
  });

  test('shows an increasing expense trend', () => {
    const transactions = [
      {
        id: 1,
        title: 'January Expense',
        category: 'Food',
        amount: 1000,
        type: 'expense',
        date: '2026-01-10'
      },
      {
        id: 2,
        title: 'February Expense',
        category: 'Food',
        amount: 2000,
        type: 'expense',
        date: '2026-02-10'
      }
    ];

    renderAnalytics(transactions);

    expect(screen.getByText('100.0%')).toBeInTheDocument();

    expect(
      screen.getByText('Increase from previous month')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Expenses increased by/)
    ).toBeInTheDocument();
  });

  test('shows a decreasing expense trend', () => {
    const transactions = [
      {
        id: 1,
        title: 'January Expense',
        category: 'Food',
        amount: 2000,
        type: 'expense',
        date: '2026-01-10'
      },
      {
        id: 2,
        title: 'February Expense',
        category: 'Food',
        amount: 1000,
        type: 'expense',
        date: '2026-02-10'
      }
    ];

    renderAnalytics(transactions);

    expect(screen.getByText('50.0%')).toBeInTheDocument();

    expect(
      screen.getByText('Decrease from previous month')
    ).toBeInTheDocument();

    expect(
      screen.getByText(/Expenses decreased by/)
    ).toBeInTheDocument();
  });

  test('displays the top spending categories', () => {
    renderAnalytics();

    const topCategoriesPanel = screen
      .getByRole('heading', { name: 'Top Spending Categories' })
      .closest('section');

    const topCategories = within(topCategoriesPanel);

    expect(topCategories.getByText('Food')).toBeInTheDocument();
    expect(topCategories.getByText('Shopping')).toBeInTheDocument();
    expect(topCategories.getByText('₹4,000')).toBeInTheDocument();
  });

  test('limits the top spending categories to five', () => {
    const transactions = Array.from({ length: 6 }, (_, index) => ({
      id: index + 1,
      title: `Expense ${index + 1}`,
      category: `Category ${index + 1}`,
      amount: (6 - index) * 1000,
      type: 'expense',
      date: '2026-03-10'
    }));

    renderAnalytics(transactions);

    const topCategoriesPanel = screen
      .getByRole('heading', { name: 'Top Spending Categories' })
      .closest('section');

    expect(
      within(topCategoriesPanel).getAllByText(
        /^Category [1-6]$/
      )
    ).toHaveLength(5);

    expect(
      within(topCategoriesPanel).queryByText('Category 6')
    ).not.toBeInTheDocument();
  });

  test('generates financial observations', () => {
    renderAnalytics();

    expect(
      screen.getByRole('heading', { name: 'Financial Observations' })
    ).toBeInTheDocument();

    expect(
      screen.getByText('Your biggest spending category')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Spending remained stable')
    ).toBeInTheDocument();

    expect(
      screen.getByText('Average daily spending')
    ).toBeInTheDocument();
  });

  test('provides a message when more monthly history is needed', () => {
    const oneMonth = [
      {
        id: 1,
        title: 'Groceries',
        category: 'Food',
        amount: 1500,
        type: 'expense',
        date: '2026-03-10'
      }
    ];

    renderAnalytics(oneMonth);

    expect(
      screen.getByText('Not available')
    ).toBeInTheDocument();

    expect(
      screen.getByText('More history needed')
    ).toBeInTheDocument();
  });

  test('shows an informative insight when there are no expenses', () => {
    renderAnalytics([]);

    expect(
      screen.getByText('No spending data yet')
    ).toBeInTheDocument();
  });
});
