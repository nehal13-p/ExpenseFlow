
import { describe, it, expect } from 'vitest';

import {
  filterTransactionsByDate,
  calculateFinancialReport,
  formatReportCurrency
} from '../utils/reportUtils';

const sampleTransactions = [
  {
    id: 1,
    title: 'Salary',
    category: 'Salary',
    date: '2026-12-01',
    amount: 45000,
    type: 'income'
  },
  {
    id: 2,
    title: 'Groceries',
    category: 'Food',
    date: '2026-12-02',
    amount: 2500,
    type: 'expense'
  },
  {
    id: 3,
    title: 'Electricity',
    category: 'Utilities',
    date: '2026-12-03',
    amount: 1200,
    type: 'expense'
  },
  {
    id: 4,
    title: 'Freelance',
    category: 'Freelance',
    date: '2026-12-04',
    amount: 8000,
    type: 'income'
  },
  {
    id: 5,
    title: 'Internet',
    category: 'Utilities',
    date: '2026-12-05',
    amount: 999,
    type: 'expense'
  }
];

describe('filterTransactionsByDate', () => {
  it('returns all transactions when no dates are provided', () => {
    expect(
      filterTransactionsByDate(sampleTransactions, '', '')
    ).toHaveLength(5);
  });

  it('filters transactions from the start date', () => {
    const result = filterTransactionsByDate(
      sampleTransactions,
      '2026-12-03',
      ''
    );

    expect(result).toHaveLength(3);
    expect(result[0].date).toBe('2026-12-03');
  });

  it('filters transactions until the end date', () => {
    const result = filterTransactionsByDate(
      sampleTransactions,
      '',
      '2026-12-02'
    );

    expect(result).toHaveLength(2);
  });

  it('filters transactions within an inclusive date range', () => {
    const result = filterTransactionsByDate(
      sampleTransactions,
      '2026-12-02',
      '2026-12-04'
    );

    expect(result).toHaveLength(3);
  });

  it('returns an empty array when no transactions match', () => {
    const result = filterTransactionsByDate(
      sampleTransactions,
      '2027-01-01',
      '2027-01-31'
    );

    expect(result).toEqual([]);
  });
});

describe('calculateFinancialReport', () => {
  it('calculates total income, expenses and balance', () => {
    const report = calculateFinancialReport(sampleTransactions);

    expect(report.totalIncome).toBe(53000);
    expect(report.totalExpenses).toBe(4699);
    expect(report.balance).toBe(48301);
  });

  it('calculates savings rate and expense ratio', () => {
    const report = calculateFinancialReport(sampleTransactions);

    expect(report.savingsRate).toBeCloseTo(
      (48301 / 53000) * 100
    );

    expect(report.expenseRatio).toBeCloseTo(
      (4699 / 53000) * 100
    );
  });

  it('sorts spending categories from highest to lowest', () => {
    const report = calculateFinancialReport(sampleTransactions);

    expect(report.categories[0]).toEqual({
      name: 'Food',
      amount: 2500
    });

    expect(report.categories[1]).toEqual({
      name: 'Utilities',
      amount: 2199
    });
  });

  it('identifies highest and lowest spending categories', () => {
    const report = calculateFinancialReport(sampleTransactions);

    expect(report.highestSpendingCategory.name).toBe('Food');
    expect(report.lowestSpendingCategory.name).toBe('Utilities');
  });

  it('calculates monthly totals', () => {
    const report = calculateFinancialReport(sampleTransactions);

    expect(report.monthly).toHaveLength(1);
    expect(report.monthly[0]).toEqual({
      month: '2026-12',
      income: 53000,
      expenses: 4699,
      balance: 48301
    });
  });

  it('handles an empty transaction list', () => {
    const report = calculateFinancialReport([]);

    expect(report.totalIncome).toBe(0);
    expect(report.totalExpenses).toBe(0);
    expect(report.balance).toBe(0);
    expect(report.savingsRate).toBe(0);
    expect(report.expenseRatio).toBe(0);
    expect(report.categories).toEqual([]);
    expect(report.monthly).toEqual([]);
    expect(report.transactionCount).toBe(0);
  });

  it('handles income of zero without division errors', () => {
    const report = calculateFinancialReport([
      {
        id: 1,
        title: 'Groceries',
        category: 'Food',
        date: '2026-12-01',
        amount: 500,
        type: 'expense'
      }
    ]);

    expect(report.savingsRate).toBe(0);
    expect(report.expenseRatio).toBe(0);
  });

  it('counts transactions correctly', () => {
    const report = calculateFinancialReport(sampleTransactions);

    expect(report.transactionCount).toBe(5);
  });
});

describe('formatReportCurrency', () => {
  it('formats whole amounts in Indian currency notation', () => {
    expect(formatReportCurrency(45000)).toBe('₹45,000');
  });

  it('formats decimal amounts', () => {
    expect(formatReportCurrency(1250.5)).toBe('₹1,250.5');
  });

  it('handles zero', () => {
    expect(formatReportCurrency(0)).toBe('₹0');
  });
});
