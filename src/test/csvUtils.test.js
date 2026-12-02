
import { describe, test, expect } from 'vitest';
import {
  convertTransactionsToCSV,
  parseTransactionsCSV
} from '../utils/csvUtils';

describe('CSV Utilities', () => {
  const sampleTransactions = [
    {
      id: 1,
      title: 'Monthly Salary',
      category: 'Salary',
      date: '2026-12-01',
      amount: 45000,
      type: 'income'
    },
    {
      id: 2,
      title: 'Grocery Shopping',
      category: 'Food',
      date: '2026-12-02',
      amount: 2500,
      type: 'expense'
    }
  ];

  test('converts transactions into CSV format', () => {
    const result = convertTransactionsToCSV(sampleTransactions);

    expect(result).toContain('"ID","Description","Category","Date","Amount","Type"');
    expect(result).toContain('"1","Monthly Salary","Salary","2026-12-01","45000","income"');
    expect(result).toContain('"2","Grocery Shopping","Food","2026-12-02","2500","expense"');
  });

  test('returns only headers when transactions are empty', () => {
    const result = convertTransactionsToCSV([]);

    expect(result).toBe('"ID","Description","Category","Date","Amount","Type"');
  });

  test('escapes commas inside transaction descriptions', () => {
    const transactions = [
      {
        id: 3,
        title: 'Food, Drinks',
        category: 'Food',
        date: '2026-12-03',
        amount: 500,
        type: 'expense'
      }
    ];

    const result = convertTransactionsToCSV(transactions);

    expect(result).toContain('"Food, Drinks"');
  });

  test('escapes quotation marks inside transaction descriptions', () => {
    const transactions = [
      {
        id: 4,
        title: 'Dinner "Special"',
        category: 'Food',
        date: '2026-12-04',
        amount: 700,
        type: 'expense'
      }
    ];

    const result = convertTransactionsToCSV(transactions);

    expect(result).toContain('"Dinner ""Special"""');
  });

  test('handles missing transaction values safely', () => {
    const transactions = [
      {
        id: 5,
        title: 'Other Expense',
        amount: 100,
        type: 'expense'
      }
    ];

    const result = convertTransactionsToCSV(transactions);

    expect(result).toContain('"5","Other Expense","","","100","expense"');
  });

  test('parses valid CSV transaction data', () => {
    const csv = [
      '"ID","Description","Category","Date","Amount","Type"',
      '"1","Monthly Salary","Salary","2026-12-01","45000","income"',
      '"2","Grocery Shopping","Food","2026-12-02","2500","expense"'
    ].join('\n');

    const result = parseTransactionsCSV(csv);

    expect(result).toHaveLength(2);
    expect(result[0].title).toBe('Monthly Salary');
    expect(result[0].amount).toBe(45000);
    expect(result[1].category).toBe('Food');
    expect(result[1].type).toBe('expense');
  });

  test('handles commas and quotation marks in descriptions', () => {
    const csv = [
      '"ID","Description","Category","Date","Amount","Type"',
      '"1","Food, Drinks and ""Snacks""","Food","2026-12-01","500","expense"'
    ].join('\n');

    const result = parseTransactionsCSV(csv);

    expect(result[0].title).toBe('Food, Drinks and "Snacks"');
  });

  test('rejects an empty CSV file', () => {
    expect(() => parseTransactionsCSV('')).toThrow(
      'The CSV file is empty.'
    );
  });

  test('rejects an invalid CSV header', () => {
    const csv = 'Name,Amount,Date';

    expect(() => parseTransactionsCSV(csv)).toThrow(
      'Invalid CSV format.'
    );
  });

  test('rejects transactions with invalid amounts', () => {
    const csv = [
      '"ID","Description","Category","Date","Amount","Type"',
      '"1","Shopping","Food","2026-12-01","abc","expense"'
    ].join('\n');

    expect(() => parseTransactionsCSV(csv)).toThrow(
      'Invalid amount'
    );
  });

  test('rejects transactions with invalid types', () => {
    const csv = [
      '"ID","Description","Category","Date","Amount","Type"',
      '"1","Shopping","Food","2026-12-01","500","transfer"'
    ].join('\n');

    expect(() => parseTransactionsCSV(csv)).toThrow(
      'Invalid transaction type'
    );
  });

  test('rejects transactions with invalid dates', () => {
    const csv = [
      '"ID","Description","Category","Date","Amount","Type"',
      '"1","Shopping","Food","2026-02-30","500","expense"'
    ].join('\n');

    expect(() => parseTransactionsCSV(csv)).toThrow(
      'Invalid date'
    );
  });

  test('rejects rows with missing required information', () => {
    const csv = [
      '"ID","Description","Category","Date","Amount","Type"',
      '"1","","Food","2026-12-01","500","expense"'
    ].join('\n');

    expect(() => parseTransactionsCSV(csv)).toThrow(
      'Missing required information'
    );
  });
});
