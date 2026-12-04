
import { describe, it, expect } from 'vitest';

import {
  BACKUP_VERSION,
  BACKUP_COLLECTIONS,
  createBackup,
  validateBackup,
  parseBackup
} from '../utils/backupUtils';

const sampleData = {
  transactions: [
    {
      id: 1,
      title: 'Salary',
      category: 'Income',
      date: '2026-12-01',
      amount: 45000,
      type: 'income'
    }
  ],
  budgets: [
    {
      id: 2,
      category: 'Food',
      limit: 5000
    }
  ],
  goals: [
    {
      id: 3,
      name: 'Emergency Fund',
      target: 50000,
      saved: 10000
    }
  ],
  payments: [
    {
      id: 4,
      title: 'Internet',
      category: 'Utilities',
      amount: 999,
      frequency: 'Monthly'
    }
  ],
  categories: [
    {
      id: 5,
      name: 'Food',
      type: 'expense'
    }
  ]
};

describe('backupUtils', () => {
  describe('createBackup', () => {
    it('creates an ExpenseFlow backup', () => {
      const backup = createBackup(sampleData);

      expect(backup.application).toBe('ExpenseFlow');
      expect(backup.version).toBe(BACKUP_VERSION);
      expect(backup.collections).toEqual(sampleData);
      expect(backup.createdAt).toBeTruthy();
    });

    it('includes every supported collection', () => {
      const backup = createBackup(sampleData);

      expect(Object.keys(backup.collections)).toEqual(
        BACKUP_COLLECTIONS
      );
    });

    it('preserves empty collections', () => {
      const emptyData = Object.fromEntries(
        BACKUP_COLLECTIONS.map((key) => [key, []])
      );

      const backup = createBackup(emptyData);

      BACKUP_COLLECTIONS.forEach((key) => {
        expect(backup.collections[key]).toEqual([]);
      });
    });
  });

  describe('validateBackup', () => {
    it('accepts a valid backup', () => {
      const backup = createBackup(sampleData);

      expect(validateBackup(backup)).toEqual({
        valid: true,
        error: ''
      });
    });

    it('rejects null input', () => {
      expect(validateBackup(null).valid).toBe(false);
    });

    it('rejects array input', () => {
      expect(validateBackup([]).valid).toBe(false);
    });

    it('rejects a backup from another application', () => {
      const backup = createBackup(sampleData);
      backup.application = 'OtherApp';

      expect(validateBackup(backup).error).toContain(
        'not an ExpenseFlow backup'
      );
    });

    it('rejects an unsupported backup version', () => {
      const backup = createBackup(sampleData);
      backup.version = 99;

      expect(validateBackup(backup).error).toContain(
        'Unsupported backup version'
      );
    });

    it('rejects missing collections', () => {
      const backup = createBackup(sampleData);
      delete backup.collections;

      expect(validateBackup(backup).valid).toBe(false);
    });

    it('rejects a collection that is not an array', () => {
      const backup = createBackup(sampleData);
      backup.collections.goals = {};

      expect(validateBackup(backup).error).toContain(
        'Invalid or missing goals'
      );
    });

    it('rejects records that are not objects', () => {
      const backup = createBackup(sampleData);
      backup.collections.transactions = ['invalid'];

      expect(validateBackup(backup).error).toContain(
        'Invalid record in transactions'
      );
    });

    it('rejects a transaction missing a required field', () => {
      const backup = createBackup(sampleData);
      delete backup.collections.transactions[0].title;

      expect(validateBackup(backup).error).toContain(
        'missing title'
      );
    });

    it('rejects a goal missing the saved field', () => {
      const backup = createBackup(sampleData);
      delete backup.collections.goals[0].saved;

      expect(validateBackup(backup).error).toContain(
        'missing saved'
      );
    });

    it('rejects a payment missing the frequency field', () => {
      const backup = createBackup(sampleData);
      delete backup.collections.payments[0].frequency;

      expect(validateBackup(backup).error).toContain(
        'missing frequency'
      );
    });

    it('accepts all empty collections', () => {
      const backup = createBackup(
        Object.fromEntries(BACKUP_COLLECTIONS.map((key) => [key, []]))
      );

      expect(validateBackup(backup).valid).toBe(true);
    });
  });

  describe('parseBackup', () => {
    it('parses a valid JSON backup', () => {
      const backup = createBackup(sampleData);
      const result = parseBackup(JSON.stringify(backup));

      expect(result.valid).toBe(true);
      expect(result.data.collections).toEqual(sampleData);
    });

    it('rejects malformed JSON', () => {
      const result = parseBackup('{invalid json');

      expect(result.valid).toBe(false);
      expect(result.error).toContain('invalid JSON');
      expect(result.data).toBeNull();
    });

    it('rejects valid JSON with an invalid backup structure', () => {
      const result = parseBackup(JSON.stringify({
        application: 'OtherApp'
      }));

      expect(result.valid).toBe(false);
      expect(result.data).toBeNull();
    });
  });
});
